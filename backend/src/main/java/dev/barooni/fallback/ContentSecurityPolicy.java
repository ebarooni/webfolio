package dev.barooni.fallback;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Base64;
import java.util.LinkedHashSet;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Makes the Content-Security-Policy header of a page. The policy lets the browser run only the
 * site's own script files and the inline scripts that are in the page when the server sends it. A
 * script that an attacker puts into the page, for example through a message text, does not run.
 *
 * <p>The pages have inline scripts: the head scripts in index.html (access check, theme, platform
 * font) and the scripts that the Angular build adds (event replay, stylesheet loading). They change
 * with each build, so the policy names their SHA-256 hashes, read from the page itself. A fixed
 * list of hashes would break the site after the next change to one of these scripts.
 */
final class ContentSecurityPolicy {

  /** A script element and its content. Prerendered pages are well-formed, so a pattern is safe. */
  private static final Pattern SCRIPT =
      Pattern.compile("<script(\\s[^>]*)?>(.*?)</script>", Pattern.DOTALL);

  private static final Pattern SOURCE_ATTRIBUTE = Pattern.compile("\\ssrc\\s*=");

  private static final Pattern TYPE_ATTRIBUTE =
      Pattern.compile("\\stype\\s*=\\s*[\"']?([^\"'\\s>]+)");

  /** Script types that the browser runs. Other types, such as JSON-LD and the state, are data. */
  private static final Set<String> RUNNABLE_TYPES =
      Set.of("", "text/javascript", "application/javascript", "module");

  /**
   * The rules for everything but inline scripts.
   *
   * <ul>
   *   <li>Styles may be inline: Angular adds component styles as style elements.
   *   <li>Images also come from shields.io (package badges) and data addresses (icons in CSS).
   *   <li>The visit statistics tracker loads from and sends to the site's own address (/insights).
   *   <li>No other site may show the pages in a frame.
   * </ul>
   */
  private static final String OTHER_DIRECTIVES =
      String.join(
          "; ",
          "default-src 'self'",
          "style-src 'self' 'unsafe-inline'",
          "img-src 'self' data: https://img.shields.io",
          "font-src 'self'",
          "connect-src 'self'",
          "object-src 'none'",
          "base-uri 'self'",
          "form-action 'self'",
          "frame-ancestors 'none'");

  private ContentSecurityPolicy() {}

  /**
   * Gives the policy for one page.
   *
   * @param html the page
   * @return the value of the Content-Security-Policy header
   */
  static String forPage(byte[] html) {
    StringBuilder scriptSources = new StringBuilder("script-src 'self'");

    for (String hash : inlineScriptHashes(new String(html, StandardCharsets.UTF_8))) {
      scriptSources.append(" 'sha256-").append(hash).append('\'');
    }

    return OTHER_DIRECTIVES + "; " + scriptSources;
  }

  /**
   * Gives the Base64 SHA-256 hashes of the inline scripts that the browser runs, once each, in the
   * order of the page.
   *
   * @param html the page
   * @return the hashes
   */
  static Set<String> inlineScriptHashes(String html) {
    Set<String> hashes = new LinkedHashSet<>();
    Matcher script = SCRIPT.matcher(html);

    while (script.find()) {
      String attributes = script.group(1) == null ? "" : script.group(1);

      if (SOURCE_ATTRIBUTE.matcher(attributes).find() || !isRunnable(attributes)) {
        continue;
      }

      hashes.add(sha256(script.group(2)));
    }

    return hashes;
  }

  private static boolean isRunnable(String attributes) {
    Matcher type = TYPE_ATTRIBUTE.matcher(attributes);
    String name = type.find() ? type.group(1).toLowerCase(Locale.ROOT) : "";

    return RUNNABLE_TYPES.contains(name);
  }

  private static String sha256(String content) {
    try {
      byte[] hash =
          MessageDigest.getInstance("SHA-256").digest(content.getBytes(StandardCharsets.UTF_8));

      return Base64.getEncoder().encodeToString(hash);
    } catch (NoSuchAlgorithmException e) {
      throw new IllegalStateException("SHA-256 is part of every Java runtime", e);
    }
  }
}
