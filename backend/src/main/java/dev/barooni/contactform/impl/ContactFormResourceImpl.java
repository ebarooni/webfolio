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
import java.time.Instant;
import java.util.logging.Level;
import java.util.logging.Logger;

/** The implementation class of ContactFormResource interface. */
public class ContactFormResourceImpl implements ContactFormResource {

  private static final Logger LOGGER = Logger.getLogger(ContactFormResourceImpl.class.getName());

  @Inject TelegramNotifier telegramNotifier;

  @Inject SubmissionLimiter submissionLimiter;

  @Override
  public Response submitContactForm(ContactFormRequest request, HttpServerRequest httpRequest) {
    // People do not see the honeypot field, so only a bot fills it in. The bot gets the normal
    // answer, so that it does not learn that its message was dropped.
    if (request.honeypot != null && !request.honeypot.isBlank()) {
      LOGGER.log(Level.INFO, "Dropped a contact form message with a filled honeypot field");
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
