package dev.barooni.contactform.limit;

import jakarta.inject.Inject;
import jakarta.inject.Singleton;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.HashMap;
import java.util.Map;
import org.eclipse.microprofile.config.inject.ConfigProperty;

/**
 * Limits how many contact form messages the site sends in a time window. Each client address has
 * its own small limit, so that one sender who sends too many messages does not block the form for
 * all other visitors. A larger limit for all clients together keeps the Telegram chat usable when
 * many addresses send at once.
 *
 * <p>The counts are kept in memory. A restart clears them, which is acceptable for a contact form.
 * Only accepted messages are counted, so the map holds at most {@code total} entries.
 */
@Singleton
public class SubmissionLimiter {

  private final int perClient;
  private final int total;
  private final Duration window;

  private final Map<String, Deque<Instant>> acceptedByClient = new HashMap<>();
  private final Deque<Instant> accepted = new ArrayDeque<>();

  /**
   * Makes a limiter.
   *
   * @param perClient the number of messages that one client address may send in the window
   * @param total the number of messages that all clients together may send in the window
   * @param window the length of the time window
   */
  @Inject
  public SubmissionLimiter(
      @ConfigProperty(name = "contact-form.limit.per-client", defaultValue = "16") int perClient,
      @ConfigProperty(name = "contact-form.limit.total", defaultValue = "128") int total,
      @ConfigProperty(name = "contact-form.limit.window", defaultValue = "PT1H") Duration window) {
    this.perClient = perClient;
    this.total = total;
    this.window = window;
  }

  /**
   * Counts a message when both limits allow it.
   *
   * @param client the address of the client
   * @param now the current time
   * @return true when the message may be sent, false when a limit is reached
   */
  public synchronized boolean tryAcquire(String client, Instant now) {
    Instant oldestCounted = now.minus(window);

    removeBefore(accepted, oldestCounted);
    acceptedByClient.values().removeIf(times -> removeBefore(times, oldestCounted));

    Deque<Instant> clientTimes = acceptedByClient.getOrDefault(client, new ArrayDeque<>());

    if (accepted.size() >= total || clientTimes.size() >= perClient) {
      return false;
    }

    accepted.addLast(now);
    clientTimes.addLast(now);
    acceptedByClient.put(client, clientTimes);

    return true;
  }

  /**
   * Removes the times at or before a limit.
   *
   * @param times the times, oldest first
   * @param limit the oldest time to keep
   * @return true when no time is left
   */
  private static boolean removeBefore(Deque<Instant> times, Instant limit) {
    while (!times.isEmpty() && !times.peekFirst().isAfter(limit)) {
      times.removeFirst();
    }

    return times.isEmpty();
  }
}
