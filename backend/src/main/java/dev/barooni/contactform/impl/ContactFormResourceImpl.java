package dev.barooni.contactform.impl;

import dev.barooni.contactform.ContactFormResource;
import dev.barooni.contactform.dto.ContactFormRequest;
import dev.barooni.contactform.limit.SubmissionLimiter;
import dev.barooni.telegram.TelegramNotifier;
import dev.barooni.telegram.dto.TelegramResponse;
import io.vertx.core.http.HttpServerRequest;
import io.vertx.core.net.SocketAddress;
import jakarta.inject.Inject;
import jakarta.ws.rs.core.Response;
import java.time.Duration;
import java.time.Instant;
import java.util.logging.Level;
import java.util.logging.Logger;
import org.eclipse.microprofile.config.inject.ConfigProperty;

/** The implementation class of ContactFormResource interface. */
public class ContactFormResourceImpl implements ContactFormResource {

  private static final Logger LOGGER = Logger.getLogger(ContactFormResourceImpl.class.getName());

  @Inject TelegramNotifier telegramNotifier;

  @Inject SubmissionLimiter submissionLimiter;

  @ConfigProperty(name = "contact-form.min-fill-time", defaultValue = "PT3S")
  Duration minFillTime;

  @Override
  public Response submitContactForm(ContactFormRequest request, HttpServerRequest httpRequest) {
    // A message that looks automated gets the normal answer, so that the bot does not learn that
    // the message was dropped and what gave it away.
    String botSignal = botSignal(request, minFillTime);
    if (botSignal != null) {
      LOGGER.log(Level.INFO, "Dropped a contact form message: {0}", botSignal);
      return Response.accepted().build();
    }

    if (!submissionLimiter.tryAcquire(clientAddress(httpRequest), Instant.now())) {
      return Response.status(Response.Status.TOO_MANY_REQUESTS).build();
    }

    final String message = formatTelegramMessage(request);
    TelegramResponse telegramResponse = telegramNotifier.notify(message);
    processResponse(telegramResponse);

    // The Telegram answer names the chat and the bot. The sender does not need it.
    return Response.accepted().build();
  }

  /**
   * Tells whether a message looks automated.
   *
   * @param request the message
   * @param minFillTime the shortest time that the form needs to be open
   * @return the reason, or null when the message looks like it came from a person
   */
  static String botSignal(ContactFormRequest request, Duration minFillTime) {
    if (request.fax != null && !request.fax.isBlank()) {
      return "the hidden field is filled";
    }

    if (request.duration == null) {
      return "no fill time";
    }

    if (request.duration < minFillTime.toMillis()) {
      return "sent too fast";
    }

    return null;
  }

  /**
   * Gives the address of the client. Behind Caddy, Quarkus takes it from the X-Forwarded-For header
   * ({@code quarkus.http.proxy.*}).
   */
  private static String clientAddress(HttpServerRequest httpRequest) {
    SocketAddress address = httpRequest == null ? null : httpRequest.remoteAddress();

    return address == null ? "unknown" : address.hostAddress();
  }

  private void processResponse(final TelegramResponse response) {
    if (response.ok()) {
      return;
    }

    String description = response.description();
    if (description == null) {
      description = "Unknown Telegram error";
    }

    throw new RuntimeException(description);
  }

  private String formatTelegramMessage(ContactFormRequest request) {
    String template =
        """
        <b>📬 New Message</b>

        <b>Name:</b> %s
        <b>Email:</b> <a href="mailto:%s">%s</a>
        %s<b>Message:</b>
        %s
        """;
    return template.formatted(
        escapeHtml(request.name),
        escapeHtml(request.email),
        escapeHtml(request.email),
        websiteLine(request.website),
        escapeHtml(request.message));
  }

  /**
   * Gives the website line, or nothing when the sender left the field empty. The address is plain
   * text, not a link: Telegram shows it as a link itself, and a link tag would let the sender
   * choose where it goes.
   */
  static String websiteLine(String website) {
    if (website == null || website.isBlank()) {
      return "";
    }

    return "<b>Website:</b> " + escapeHtml(website.strip()) + "\n";
  }

  /**
   * Escapes text for Telegram HTML. The quote must be escaped too: the email is in an attribute.
   */
  static String escapeHtml(String value) {
    if (value == null) {
      return "";
    }

    return value
        .replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace("\"", "&quot;");
  }
}
