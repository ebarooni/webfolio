package dev.barooni.pluginstats;

import static com.github.tomakehurst.wiremock.client.WireMock.get;
import static com.github.tomakehurst.wiremock.client.WireMock.okForContentType;
import static com.github.tomakehurst.wiremock.client.WireMock.serverError;
import static com.github.tomakehurst.wiremock.client.WireMock.urlEqualTo;
import static dev.barooni.Constants.API;
import static dev.barooni.Constants.PLUGIN_STATS;
import static dev.barooni.Constants.V1;
import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.equalTo;
import static org.hamcrest.Matchers.nullValue;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import com.github.tomakehurst.wiremock.WireMockServer;
import dev.barooni.pluginstats.dto.PluginStats;
import dev.barooni.pluginstats.source.GitHubRepositoryClient;
import dev.barooni.pluginstats.source.NpmDownloadsClient;
import io.quarkus.test.common.QuarkusTestResource;
import io.quarkus.test.junit.QuarkusTest;
import io.restassured.response.ValidatableResponse;
import jakarta.inject.Inject;
import jakarta.ws.rs.core.HttpHeaders;
import jakarta.ws.rs.core.MediaType;
import java.time.Duration;
import java.time.Instant;
import org.eclipse.microprofile.rest.client.inject.RestClient;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.MethodOrderer.MethodName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestMethodOrder;

@QuarkusTest
@QuarkusTestResource(value = WireMockPluginSources.class, restrictToAnnotatedClass = true)
@TestMethodOrder(MethodName.class)
class PluginStatsResourceTest {

  private static final String NPM = "/downloads/point/last-month/@ebarooni/capacitor-calendar";
  private static final String GITHUB = "/repos/ebarooni/capacitor-calendar";

  private static final Duration MAX_AGE = Duration.ofDays(1);

  WireMockServer sources;

  @Inject PluginStatsCollector sharedCollector;

  @RestClient NpmDownloadsClient npm;

  @RestClient GitHubRepositoryClient gitHub;

  @BeforeEach
  void removeStubs() {
    sources.resetAll();
  }

  @Test
  void test01_numbersAreNullBeforeTheFirstReading() {
    getStats()
        .header(HttpHeaders.CACHE_CONTROL, equalTo("no-store"))
        .body("monthlyDownloads", nullValue())
        .body("stars", nullValue());
  }

  @Test
  void test02_numbersComeFromNpmAndGitHub() {
    stubNpm("{\"downloads\": 4321, \"package\": \"@ebarooni/capacitor-calendar\"}");
    stubGitHub("{\"stargazers_count\": 87, \"private\": false}");

    sharedCollector.refresh();

    getStats()
        .header(HttpHeaders.CACHE_CONTROL, equalTo("max-age=300"))
        .body("monthlyDownloads", equalTo(4321))
        .body("stars", equalTo(87));
  }

  @Test
  void test03_oneFailedSourceDoesNotHideTheOther() {
    sources.stubFor(get(urlEqualTo(NPM)).willReturn(serverError()));
    stubGitHub("{\"stargazers_count\": 87}");

    PluginStatsCollector collector = newCollector();
    collector.refresh();

    assertEquals(new PluginStats(null, 87L), collector.current(Instant.now()));
  }

  @Test
  void test04_answersWithoutNumberAreNotShown() {
    stubNpm("{\"error\": \"package not found\"}");
    stubGitHub("not json");

    PluginStatsCollector collector = newCollector();
    collector.refresh();

    assertEquals(new PluginStats(null, null), collector.current(Instant.now()));
  }

  @Test
  void test05_lastNumbersStayUntilTheyAreTooOld() {
    stubNpm("{\"downloads\": 4321}");
    stubGitHub("{\"stargazers_count\": 87}");

    PluginStatsCollector collector = newCollector();
    collector.refresh();
    sources.resetAll();
    collector.refresh();

    Instant now = Instant.now();
    assertEquals(new PluginStats(4321L, 87L), collector.current(now));

    PluginStats tooOld = collector.current(now.plus(MAX_AGE).plusSeconds(1));
    assertNull(tooOld.monthlyDownloads());
    assertNull(tooOld.stars());
  }

  @Test
  void test06_zeroDoesNotReplaceTheLastNumber() {
    stubNpm("{\"downloads\": 4321}");
    stubGitHub("{\"stargazers_count\": 87}");

    PluginStatsCollector collector = newCollector();
    collector.refresh();
    stubNpm("{\"downloads\": 0}");
    collector.refresh();

    assertEquals(new PluginStats(4321L, 87L), collector.current(Instant.now()));
  }

  private PluginStatsCollector newCollector() {
    return new PluginStatsCollector(npm, gitHub, MAX_AGE);
  }

  private void stubNpm(String body) {
    sources.stubFor(
        get(urlEqualTo(NPM)).willReturn(okForContentType(MediaType.APPLICATION_JSON, body)));
  }

  private void stubGitHub(String body) {
    sources.stubFor(
        get(urlEqualTo(GITHUB)).willReturn(okForContentType(MediaType.APPLICATION_JSON, body)));
  }

  private static ValidatableResponse getStats() {
    return given().when().get(API + V1 + PLUGIN_STATS).then().statusCode(200);
  }
}
