package dev.barooni.contactform.impl;

import static org.junit.jupiter.api.Assertions.assertEquals;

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
}
