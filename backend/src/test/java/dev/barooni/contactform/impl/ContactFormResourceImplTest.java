package dev.barooni.contactform.impl;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

class ContactFormResourceImplTest {

  @Test
  void escapeHtmlEscapesTheAttributeQuote() {
    // The email is also in the href of the Telegram message.
    assertEquals("a&quot;b@c &lt;x&gt; &amp;", ContactFormResourceImpl.escapeHtml("a\"b@c <x> &"));
  }
}
