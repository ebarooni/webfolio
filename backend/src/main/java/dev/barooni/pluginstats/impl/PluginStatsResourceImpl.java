package dev.barooni.pluginstats.impl;

import dev.barooni.pluginstats.PluginStatsCollector;
import dev.barooni.pluginstats.PluginStatsResource;
import jakarta.inject.Inject;
import jakarta.ws.rs.core.CacheControl;
import jakarta.ws.rs.core.Response;
import java.time.Instant;

/** The implementation class of PluginStatsResource interface. */
public class PluginStatsResourceImpl implements PluginStatsResource {

  private static final int BROWSER_CACHE_SECONDS = 300;

  @Inject PluginStatsCollector collector;

  @Override
  public Response getPluginStats() {
    CacheControl cacheControl = new CacheControl();
    cacheControl.setMaxAge(BROWSER_CACHE_SECONDS);

    return Response.ok(collector.current(Instant.now())).cacheControl(cacheControl).build();
  }
}
