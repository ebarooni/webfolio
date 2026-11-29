package dev.barooni.contactform;

import dev.barooni.contactform.dto.ContactFormRequest;
import io.vertx.core.http.HttpServerRequest;
import jakarta.validation.Valid;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.eclipse.microprofile.openapi.annotations.Operation;
import org.eclipse.microprofile.openapi.annotations.media.Content;
import org.eclipse.microprofile.openapi.annotations.media.Schema;
import org.eclipse.microprofile.openapi.annotations.parameters.RequestBody;
import org.eclipse.microprofile.openapi.annotations.responses.APIResponse;
import org.eclipse.microprofile.openapi.annotations.responses.APIResponses;
import org.eclipse.microprofile.openapi.annotations.tags.Tag;

/** Endpoints for receiving contact requests from the website. */
@Path("/api/v1/contact-form")
@Consumes(MediaType.APPLICATION_JSON)
@Tag(description = "Endpoints for receiving contact requests from the website.", name = "Contact")
public interface ContactFormResource {

  /**
   * Receives a contact form submission and forwards it to the site owner. Each client address may
   * send only a few messages in a time window ({@code contact-form.limit.*}).
   *
   * @param request the name, email address and message of the sender
   * @param httpRequest the HTTP request, for the client address
   * @return 202 when the message is accepted, 429 when the client sent too many messages
   */
  @POST
  @Operation(summary = "Submit a contact form")
  @APIResponses({
    @APIResponse(responseCode = "202", description = "Submission accepted."),
    @APIResponse(responseCode = "400", description = "Validation failed or payload is malformed."),
    @APIResponse(
        responseCode = "429",
        description = "Too many messages from this client. Try again later."),
    @APIResponse(responseCode = "500", description = "Unexpected server error.")
  })
  Response submitContactForm(
      @RequestBody(
              content =
                  @Content(
                      mediaType = MediaType.APPLICATION_JSON,
                      schema = @Schema(implementation = ContactFormRequest.class)),
              description = "The contact data and message.",
              required = true)
          @Valid
          ContactFormRequest request,
      @Context HttpServerRequest httpRequest);
}
