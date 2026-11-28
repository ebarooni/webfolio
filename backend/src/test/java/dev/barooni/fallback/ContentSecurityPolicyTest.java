package dev.barooni.fallback;

import static org.hamcrest.MatcherAssert.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.endsWith;
import static org.junit.jupiter.api.Assertions.assertEquals;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.Test;

class ContentSecurityPolicyTest {

  // SHA-256 of "alert(1)" and of "go()", in Base64, computed with:
  // printf 'alert(1)' | openssl dgst -sha256 -binary | base64
  private static final String ALERT_HASH = "bhHHL3z2vDgxUt0W3dWQOrprscmda2Y5pLsLg4GF+pI=";
  private static final String GO_HASH = "5KYv+PUboo5h+0+YAtGRPbwv5d/QxzHslP4YGnUaxRw=";

  @Test
  void hashesOnlyTheInlineScriptsThatRun() {
    String html =
        """
        <head>
        <script>alert(1)</script>
        <script type="text/javascript" id="contract">go()</script>
        <script src="main.js" type="module"></script>
        <script type="application/ld+json">{"@type":"Person"}</script>
        <script id="ng-state" type="application/json">{}</script>
        <script>alert(1)</script>
        </head>
        """;

    Set<String> hashes = ContentSecurityPolicy.inlineScriptHashes(html);

    assertEquals(List.of(ALERT_HASH, GO_HASH), List.copyOf(hashes));
  }

  @Test
  void policyNamesTheHashesAndTheFixedRules() {
    String policy =
        ContentSecurityPolicy.forPage("<script>alert(1)</script>".getBytes(StandardCharsets.UTF_8));

    assertThat(policy, endsWith("script-src 'self' 'sha256-" + ALERT_HASH + "'"));
    assertThat(policy, containsString("default-src 'self'"));
    assertThat(policy, containsString("object-src 'none'"));
    assertThat(policy, containsString("img-src 'self' data: https://img.shields.io"));
  }

  @Test
  void pageWithoutInlineScriptsAllowsOnlyScriptFiles() {
    String policy = ContentSecurityPolicy.forPage("<p>Hi</p>".getBytes(StandardCharsets.UTF_8));

    assertThat(policy, endsWith("script-src 'self'"));
  }
}
