package dev.barooni.pluginstats;

import static com.github.tomakehurst.wiremock.core.WireMockConfiguration.options;

import com.github.tomakehurst.wiremock.WireMockServer;
import io.quarkus.test.common.QuarkusTestResourceLifecycleManager;
import java.util.Map;

/** Server in the place of npm and GitHub in tests. It answers 404 until a test adds stubs. */
public class WireMockPluginSources implements QuarkusTestResourceLifecycleManager {

  private WireMockServer wireMockServer;

  @Override
  public Map<String, String> start() {
    wireMockServer = new WireMockServer(options().dynamicPort());
    wireMockServer.start();

    return Map.of(
        "quarkus.rest-client.npm-downloads.url",
        wireMockServer.baseUrl(),
        "quarkus.rest-client.github-repository.url",
        wireMockServer.baseUrl(),
        "telegram.chat.id",
        "fake-chat-id",
        "quarkus.rest-client.telegram-api.url",
        wireMockServer.baseUrl());
  }

  @Override
  public void inject(TestInjector testInjector) {
    testInjector.injectIntoFields(
        wireMockServer, new TestInjector.MatchesType(WireMockServer.class));
  }

  @Override
  public void stop() {
    if (wireMockServer != null) {
      wireMockServer.stop();
      wireMockServer = null;
    }
  }
}
