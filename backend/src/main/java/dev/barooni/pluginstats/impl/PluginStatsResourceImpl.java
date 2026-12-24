package dev.barooni.pluginstats.impl;

import dev.barooni.pluginstats.PluginStatsCollector;
import dev.barooni.pluginstats.PluginStatsResource;
import dev.barooni.pluginstats.dto.PluginStats;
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
    PluginStats stats = collector.current(Instant.now());
    CacheControl cacheControl = new CacheControl();
    cacheControl.setNoTransform(false);

    // Right after a start the numbers can be missing for a moment. A browser must not keep that.
    if (stats.monthlyDownloads() == null || stats.stars() == null) {
      cacheControl.setNoStore(true);
    } else {
      cacheControl.setMaxAge(BROWSER_CACHE_SECONDS);
    }

    return Response.ok(stats).cacheControl(cacheControl).build();
  }
}
