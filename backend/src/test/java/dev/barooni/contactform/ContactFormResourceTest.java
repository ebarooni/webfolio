package dev.barooni.contactform;

import static dev.barooni.Constants.API;
import static dev.barooni.Constants.CONTACT_FORM;
import static dev.barooni.Constants.V1;
import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.emptyString;

import dev.barooni.telegram.WireMockTelegram;
import io.quarkus.test.common.QuarkusTestResource;
import io.quarkus.test.junit.QuarkusTest;
import jakarta.json.Json;
import jakarta.json.JsonObject;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.junit.jupiter.api.MethodOrderer.MethodName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestMethodOrder;

@QuarkusTest
@QuarkusTestResource(value = WireMockTelegram.class, restrictToAnnotatedClass = true)
@TestMethodOrder(MethodName.class)
class ContactFormResourceTest {
  private static final String endpointContactForm = API + V1 + CONTACT_FORM;

  private static final String keyEmail = "email";
  private static final String keyMessage = "message";
  private static final String keyName = "name";
  private static final String keyFax = "fax";
  private static final String keyDuration = "duration";

  /** Long enough for the bot check: the form sends at least 3000 ms. */
  private static final long humanDuration = 8000;

  /** contact-form.limit.per-client in application.properties. */
  private static final int perClientLimit = 16;

  private static final String keyWebsite = "website";

  /** Caddy sends the visitor's address in this header. */
  private static final String FORWARDED_FOR = "X-Forwarded-For";

  private static final String invalidEmail01 = "a";

  private static final String invalidMessage01 = "";

  private static final String invalidName01 = "";

  private static final String validEmail01 = "a@b";
  private static final String validEmail02 = "first.last@email.com";

  private static final String validMessage01 = "A message.";

  private static final String validName01 = "Max Mustermann";

  @Test
  void test01_submitContactFormWithValidData() {
    JsonObject body =
        Json.createObjectBuilder()
            .add(keyEmail, validEmail01)
            .add(keyName, validName01)
            .add(keyMessage, validMessage01)
            .add(keyDuration, humanDuration)
            .build();

    given()
        .contentType(MediaType.APPLICATION_JSON)
        .body(body.toString())
        .when()
        .post(endpointContactForm)
        .then()
        .statusCode(Response.Status.ACCEPTED.getStatusCode());
  }

  @Test
  void test02_submitContactFormWithValidData() {
    JsonObject body =
        Json.createObjectBuilder()
            .add(keyEmail, validEmail02)
            .add(keyName, validName01)
            .add(keyMessage, validMessage01)
            .add(keyDuration, humanDuration)
            .build();

    given()
        .contentType(MediaType.APPLICATION_JSON)
        .body(body.toString())
        .when()
        .post(endpointContactForm)
        .then()
        .statusCode(Response.Status.ACCEPTED.getStatusCode());
  }

  @Test
  void test03_submitContactFormWithInvalidEmail() {
    JsonObject body =
        Json.createObjectBuilder()
            .add(keyEmail, invalidEmail01)
            .add(keyName, validName01)
            .add(keyMessage, validMessage01)
            .build();

    given()
        .contentType(MediaType.APPLICATION_JSON)
        .body(body.toString())
        .when()
        .post(endpointContactForm)
        .then()
        .statusCode(Response.Status.BAD_REQUEST.getStatusCode());
  }

  @Test
  void test04_submitContactFormWithEmptyName() {
    JsonObject body =
        Json.createObjectBuilder()
            .add(keyEmail, validEmail02)
            .add(keyName, invalidName01)
            .add(keyMessage, validMessage01)
            .build();

    given()
        .contentType(MediaType.APPLICATION_JSON)
        .body(body.toString())
        .when()
        .post(endpointContactForm)
        .then()
        .statusCode(Response.Status.BAD_REQUEST.getStatusCode());
  }

  @Test
  void test05_submitContactFormWithEmptyMessage() {
    JsonObject body =
        Json.createObjectBuilder()
            .add(keyEmail, validEmail02)
            .add(keyName, validName01)
            .add(keyMessage, invalidMessage01)
            .build();

    given()
        .contentType(MediaType.APPLICATION_JSON)
        .body(body.toString())
        .when()
        .post(endpointContactForm)
        .then()
        .statusCode(Response.Status.BAD_REQUEST.getStatusCode());
  }

  @Test
  void test06_submitContactFormWithInvalidData() {
    JsonObject body =
        Json.createObjectBuilder()
            .add(keyEmail, invalidEmail01)
            .add(keyName, invalidName01)
            .add(keyMessage, invalidMessage01)
            .build();

    given()
        .contentType(MediaType.APPLICATION_JSON)
        .body(body.toString())
        .when()
        .post(endpointContactForm)
        .then()
        .statusCode(Response.Status.BAD_REQUEST.getStatusCode());
  }

  @Test
  void test07_acceptedSubmissionDoesNotEchoTheTelegramAnswer() {
    given()
        .contentType(MediaType.APPLICATION_JSON)
        .header(FORWARDED_FOR, "203.0.113.10")
        .body(validBody().toString())
        .when()
        .post(endpointContactForm)
        .then()
        .statusCode(Response.Status.ACCEPTED.getStatusCode())
        .body(emptyString());
  }

  @Test
  void test08_filledTrapFieldIsAcceptedButDropped() {
    JsonObject body = Json.createObjectBuilder(validBody()).add(keyFax, "+49 30 1234567").build();

    // The dropped messages are not counted, so they do not use up the limit of the client.
    for (int attempt = 0; attempt < 5; attempt++) {
      given()
          .contentType(MediaType.APPLICATION_JSON)
          .header(FORWARDED_FOR, "203.0.113.20")
          .body(body.toString())
          .when()
          .post(endpointContactForm)
          .then()
          .statusCode(Response.Status.ACCEPTED.getStatusCode());
    }
  }

  @Test
  void test09_clientThatSendsTooManyMessagesIsLimited() {
    for (int attempt = 0; attempt < perClientLimit; attempt++) {
      postValidFrom("203.0.113.30").then().statusCode(Response.Status.ACCEPTED.getStatusCode());
    }

    postValidFrom("203.0.113.30")
        .then()
        .statusCode(Response.Status.TOO_MANY_REQUESTS.getStatusCode());

    // Another visitor can still send.
    postValidFrom("203.0.113.31").then().statusCode(Response.Status.ACCEPTED.getStatusCode());
  }

  private static io.restassured.response.Response postValidFrom(String address) {
    return given()
        .contentType(MediaType.APPLICATION_JSON)
        .header(FORWARDED_FOR, address)
        .body(validBody().toString())
        .when()
        .post(endpointContactForm);
  }

  private static JsonObject validBody() {
    return Json.createObjectBuilder()
        .add(keyEmail, validEmail02)
        .add(keyName, validName01)
        .add(keyMessage, validMessage01)
        .add(keyDuration, humanDuration)
        .build();
  }

  @Test
  void test10_websiteIsOptionalButMustBeAnAddress() {
    for (String website : new String[] {"", "example.com", "https://www.example.co.uk/a?b=1"}) {
      given()
          .contentType(MediaType.APPLICATION_JSON)
          .header(FORWARDED_FOR, "203.0.113.40")
          .body(Json.createObjectBuilder(validBody()).add(keyWebsite, website).build().toString())
          .when()
          .post(endpointContactForm)
          .then()
          .statusCode(Response.Status.ACCEPTED.getStatusCode());
    }

    for (String website : new String[] {"example", "javascript:alert(1)", "ftp://example.com"}) {
      given()
          .contentType(MediaType.APPLICATION_JSON)
          .header(FORWARDED_FOR, "203.0.113.41")
          .body(Json.createObjectBuilder(validBody()).add(keyWebsite, website).build().toString())
          .when()
          .post(endpointContactForm)
          .then()
          .statusCode(Response.Status.BAD_REQUEST.getStatusCode());
    }
  }

  @Test
  void test11_automatedLookingMessagesAreAcceptedButDropped() {
    JsonObject withoutDuration = Json.createObjectBuilder(validBody()).remove(keyDuration).build();
    JsonObject tooFast = Json.createObjectBuilder(validBody()).add(keyDuration, 900).build();

    // Same answer as for a real message. They are not counted, so the client keeps its limit.
    for (int attempt = 0; attempt < 3; attempt++) {
      for (JsonObject body : new JsonObject[] {withoutDuration, tooFast}) {
        given()
            .contentType(MediaType.APPLICATION_JSON)
            .header(FORWARDED_FOR, "203.0.113.50")
            .body(body.toString())
            .when()
            .post(endpointContactForm)
            .then()
            .statusCode(Response.Status.ACCEPTED.getStatusCode());
      }
    }

    for (int attempt = 0; attempt < perClientLimit; attempt++) {
      postValidFrom("203.0.113.50").then().statusCode(Response.Status.ACCEPTED.getStatusCode());
    }

    postValidFrom("203.0.113.50")
        .then()
        .statusCode(Response.Status.TOO_MANY_REQUESTS.getStatusCode());
  }
}
