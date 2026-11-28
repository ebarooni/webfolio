package dev.barooni.fallback;

import static io.restassured.RestAssured.given;
import static org.hamcrest.MatcherAssert.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.notNullValue;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;

import dev.barooni.telegram.WireMockTelegram;
import io.quarkus.test.common.QuarkusTestResource;
import io.quarkus.test.junit.QuarkusTest;
import jakarta.ws.rs.core.HttpHeaders;
import jakarta.ws.rs.core.Response;
import java.util.Set;
import org.junit.jupiter.api.Assumptions;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

// The app needs the Telegram settings to start, also when this test does not send messages.
@QuarkusTest
@QuarkusTestResource(value = WireMockTelegram.class, restrictToAnnotatedClass = true)
class FallbackResourceTest {

  @ParameterizedTest
  @ValueSource(strings = {"/api", "/api/v1/unknown"})
  void unknownApiAddressIsNotFound(String path) {
    given().when().get(path).then().statusCode(Response.Status.NOT_FOUND.getStatusCode());
  }

  @ParameterizedTest
  @ValueSource(strings = {"/profile.jpeg", "/blog/old-post.html", "/chunk-ABC123.js"})
  void missingFileIsNotFound(String path) {
    given().when().get(path).then().statusCode(Response.Status.NOT_FOUND.getStatusCode());
  }

  @Test
  void appRouteGetsTheApp() {
    // The backend build copies the frontend build. Without it there is no page to return.
    Assumptions.assumeTrue(hasResource("index.csr.html") || hasResource("index.html"));

    given()
        .when()
        .get("/blog/moving-away-from-firebase-hosting")
        .then()
        .statusCode(Response.Status.OK.getStatusCode());
  }

  @Test
  void homeGetsTheApp() {
    // With prerendered pages, the root "index.html" is the prerendered home page.
    Assumptions.assumeTrue(hasResource("index.csr.html") || hasResource("index.html"));

    given()
        .when()
        .get("/")
        .then()
        .statusCode(Response.Status.OK.getStatusCode())
        .body(containsString("<app-root"));
  }

  @ParameterizedTest
  @ValueSource(strings = {"/plugins/capacitor-calendar", "/plugins/capacitor-calendar/"})
  void prerenderedRouteGetsItsOwnPage(String path) {
    Assumptions.assumeTrue(hasResource("plugins/capacitor-calendar/index.html"));

    given()
        .when()
        .get(path)
        .then()
        .statusCode(Response.Status.OK.getStatusCode())
        .body(containsString("<h1"));
  }

  @ParameterizedTest
  @ValueSource(strings = {"/de", "/nl/", "/de/blog/from-astro-to-angular", "/nl/projects"})
  void languageRouteGetsItsOwnPage(String path) {
    Assumptions.assumeTrue(hasResource("de/index.html"));

    given()
        .when()
        .get(path)
        .then()
        .statusCode(Response.Status.OK.getStatusCode())
        .body(containsString("<h1"));
  }

  @ParameterizedTest
  @ValueSource(strings = {"/unknown", "/de/unknown", "/nl/blog/unknown-post", "/blog/unknown-post"})
  void unknownPageIsNotFoundButShowsTheApp(String path) {
    // Only a build with prerendered pages knows every page.
    Assumptions.assumeTrue(hasResource("index.csr.html"));

    given()
        .when()
        .get(path)
        .then()
        .statusCode(Response.Status.NOT_FOUND.getStatusCode())
        .body(containsString("<app-root"));
  }

  @ParameterizedTest
  @ValueSource(strings = {"/", "/de", "/de/", "/nl/projects", "/plugins/capacitor-calendar/"})
  void pageIsCheckedAgainOnEveryVisit(String path) {
    // A cached page names build files that a later deploy removes, so it must not be reused
    // without asking. "/" and "/de/" must not come from the static file handler and its day cache.
    Assumptions.assumeTrue(hasResource("de/index.html"));

    given()
        .when()
        .get(path)
        .then()
        .statusCode(Response.Status.OK.getStatusCode())
        .header(HttpHeaders.CACHE_CONTROL, FallbackResource.PAGE_CACHE_CONTROL)
        .body(containsString("<app-root"));
  }

  @Test
  void unknownPageIsCheckedAgainOnEveryVisit() {
    Assumptions.assumeTrue(hasResource("index.csr.html"));

    given()
        .when()
        .get("/unknown")
        .then()
        .statusCode(Response.Status.NOT_FOUND.getStatusCode())
        .header(HttpHeaders.CACHE_CONTROL, FallbackResource.PAGE_CACHE_CONTROL);
  }

  @ParameterizedTest
  @ValueSource(strings = {"/", "/de/", "/plugins/capacitor-calendar", "/access-denied"})
  void unchangedPageIsNotSentAgain(String path) {
    // The browser and crawlers send the entity tag of their cached copy. An unchanged page then
    // costs a "304 Not Modified" answer, which keeps the same caching rule.
    Assumptions.assumeTrue(hasResource("de/index.html"));

    String tag =
        given()
            .when()
            .get(path)
            .then()
            .statusCode(Response.Status.OK.getStatusCode())
            .header(HttpHeaders.ETAG, notNullValue())
            .extract()
            .header(HttpHeaders.ETAG);

    given()
        .header(HttpHeaders.IF_NONE_MATCH, tag)
        .when()
        .get(path)
        .then()
        .statusCode(Response.Status.NOT_MODIFIED.getStatusCode())
        .header(HttpHeaders.ETAG, tag)
        .header(HttpHeaders.CACHE_CONTROL, FallbackResource.PAGE_CACHE_CONTROL);

    given()
        .header(HttpHeaders.IF_NONE_MATCH, "\"an-older-build\"")
        .when()
        .get(path)
        .then()
        .statusCode(Response.Status.OK.getStatusCode())
        .body(containsString("<app-root"));
  }

  @Test
  void pagesOfDifferentContentHaveDifferentTags() {
    Assumptions.assumeTrue(hasResource("de/index.html"));

    String home = given().when().get("/").then().extract().header(HttpHeaders.ETAG);
    String german = given().when().get("/de/").then().extract().header(HttpHeaders.ETAG);

    assertNotEquals(home, german);
  }

  @ParameterizedTest
  @ValueSource(strings = {"/", "/de/projects", "/unknown"})
  void pageIsCompressed(String path) {
    Assumptions.assumeTrue(hasResource("index.csr.html"));

    // RestAssured asks for gzip and unpacks the body, so the HTML is still readable here.
    given()
        .when()
        .get(path)
        .then()
        .header(HttpHeaders.CONTENT_ENCODING, "gzip")
        .header(HttpHeaders.VARY, FallbackResource.PAGE_VARY)
        .body(containsString("<app-root"));
  }

  @ParameterizedTest
  @ValueSource(strings = {"/", "/de/projects", "/access-denied", "/unknown"})
  void pageAllowsOnlyItsOwnInlineScripts(String path) {
    Assumptions.assumeTrue(hasResource("index.csr.html"));

    io.restassured.response.Response response = given().when().get(path);
    String policy = response.header(FallbackResource.CONTENT_SECURITY_POLICY);
    Set<String> hashes = ContentSecurityPolicy.inlineScriptHashes(response.asString());

    assertThat(policy, containsString("script-src 'self' 'sha256-"));
    assertThat(policy, containsString("frame-ancestors 'none'"));
    assertThat(policy, not(containsString("'unsafe-inline' 'sha256")));
    assertFalse(hashes.isEmpty(), "The pages have inline head scripts");

    for (String hash : hashes) {
      assertThat(policy, containsString("'sha256-" + hash + "'"));
    }
  }

  @ParameterizedTest
  @ValueSource(strings = {"/", "/api/v1/unknown", "/q/health"})
  void answerHasSecurityHeaders(String path) {
    given()
        .when()
        .get(path)
        .then()
        .header("X-Content-Type-Options", "nosniff")
        .header("X-Frame-Options", "SAMEORIGIN")
        .header("Referrer-Policy", "strict-origin-when-cross-origin")
        .header("Permissions-Policy", containsString("camera=()"));
  }

  @Test
  void accessDeniedGetsTheApp() {
    Assumptions.assumeTrue(hasResource("index.csr.html"));

    given().when().get("/access-denied").then().statusCode(Response.Status.OK.getStatusCode());
  }

  private static boolean hasResource(String name) {
    return Thread.currentThread().getContextClassLoader().getResource("META-INF/resources/" + name)
        != null;
  }
}
