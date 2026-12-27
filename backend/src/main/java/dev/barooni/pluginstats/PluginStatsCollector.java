package dev.barooni.pluginstats;

import dev.barooni.pluginstats.dto.PluginStats;
import dev.barooni.pluginstats.source.GitHubRepositoryClient;
import dev.barooni.pluginstats.source.NpmDownloadsClient;
import io.quarkus.scheduler.Scheduled;
import jakarta.inject.Inject;
import jakarta.inject.Singleton;
import java.time.Duration;
import java.time.Instant;
import java.util.function.Supplier;
import java.util.logging.Level;
import java.util.logging.Logger;
import org.eclipse.microprofile.config.inject.ConfigProperty;
import org.eclipse.microprofile.rest.client.inject.RestClient;

/**
 * Reads the plugin numbers from npm and GitHub in the background and keeps the newest ones in
 * memory. When a source does not answer, its last number stays until it is older than {@code
 * plugin-stats.max-age}. The two sources do not depend on each other.
 */
@Singleton
public class PluginStatsCollector {

  private static final Logger LOGGER = Logger.getLogger(PluginStatsCollector.class.getName());

  private final NpmDownloadsClient npm;
  private final GitHubRepositoryClient gitHub;
  private final Duration maxAge;

  private volatile Reading monthlyDownloads;
  private volatile Reading stars;

  /**
   * Makes a collector that knows no numbers yet.
   *
   * @param npm the client for the npm downloads
   * @param gitHub the client for the GitHub repository
   * @param maxAge how long a number may be shown after it was read
   */
  @Inject
  public PluginStatsCollector(
      @RestClient NpmDownloadsClient npm,
      @RestClient GitHubRepositoryClient gitHub,
      @ConfigProperty(name = "plugin-stats.max-age", defaultValue = "P1D") Duration maxAge) {
    this.npm = npm;
    this.gitHub = gitHub;
    this.maxAge = maxAge;
  }

  /** Reads both numbers again. The first run is at the start of the app. */
  @Scheduled(
      every = "${plugin-stats.refresh-every:15m}",
      concurrentExecution = Scheduled.ConcurrentExecution.SKIP)
  void refresh() {
    monthlyDownloads = read("npm downloads", () -> npm.lastMonth().downloads(), monthlyDownloads);
    stars = read("GitHub stars", () -> gitHub.repository().stars(), stars);
  }

  /**
   * Gives the newest known numbers.
   *
   * @param now the current time
   * @return the numbers; a number that is not known or too old is null
   */
  public PluginStats current(Instant now) {
    return new PluginStats(valueAt(monthlyDownloads, now), valueAt(stars, now));
  }

  private Long valueAt(Reading reading, Instant now) {
    if (reading == null || reading.time().plus(maxAge).isBefore(now)) {
      return null;
    }

    return reading.value();
  }

  private static Reading read(String name, Supplier<Long> source, Reading previous) {
    try {
      Long value = source.get();

      // An answer without a number is no answer. Zero is an error of the source: the plugin has
      // downloads and stars. It must not replace the last good number.
      if (value != null && value > 0) {
        return new Reading(value, Instant.now());
      }

      LOGGER.log(Level.WARNING, "The answer for {0} has no usable number", name);
    } catch (RuntimeException e) {
      LOGGER.log(Level.WARNING, "Could not read {0}: {1}", new Object[] {name, e.getMessage()});
    }

    return previous;
  }

  /** A number and the time when it was read. */
  private record Reading(long value, Instant time) {}
}
