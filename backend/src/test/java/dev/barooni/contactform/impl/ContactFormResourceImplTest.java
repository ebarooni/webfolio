package dev.barooni.contactform.impl;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;

import dev.barooni.contactform.dto.ContactFormRequest;
import java.time.Duration;
import org.junit.jupiter.api.Test;

class ContactFormResourceImplTest {

  @Test
  void escapeHtmlEscapesTheAttributeQuote() {
    // The email is also in the href of the Telegram message.
    assertEquals("a&quot;b@c &lt;x&gt; &amp;", ContactFormResourceImpl.escapeHtml("a\"b@c <x> &"));
  }

  @Test
  void websiteLineIsEmptyWithoutWebsite() {
    assertEquals("", ContactFormResourceImpl.websiteLine(null));
    assertEquals("", ContactFormResourceImpl.websiteLine("  "));
  }

  @Test
  void websiteLineIsEscapedPlainText() {
    assertEquals(
        "<b>Website:</b> example.com/?a=1&amp;b=&lt;x&gt;\n",
        ContactFormResourceImpl.websiteLine(" example.com/?a=1&b=<x> "));
  }

  @Test
  void botSignalFindsAutomatedMessages() {
    Duration minimum = Duration.ofSeconds(3);

    assertNull(ContactFormResourceImpl.botSignal(request(null, 3000L), minimum));
    assertNull(ContactFormResourceImpl.botSignal(request(" ", 60_000L), minimum));
    assertNotNull(ContactFormResourceImpl.botSignal(request("+49 30 1", 60_000L), minimum));
    assertNotNull(ContactFormResourceImpl.botSignal(request(null, null), minimum));
    assertNotNull(ContactFormResourceImpl.botSignal(request(null, 2999L), minimum));
  }

  private static ContactFormRequest request(String fax, Long duration) {
    ContactFormRequest request = new ContactFormRequest();
    request.fax = fax;
    request.duration = duration;
    return request;
  }
}
