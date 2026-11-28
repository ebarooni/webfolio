package dev.barooni.contactform.limit;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Duration;
import java.time.Instant;
import org.junit.jupiter.api.Test;

class SubmissionLimiterTest {

  private static final Instant START = Instant.parse("2026-11-28T12:00:00Z");

  @Test
  void clientIsLimitedButOtherClientsAreNot() {
    SubmissionLimiter limiter = new SubmissionLimiter(2, 10, Duration.ofHours(1));

    assertTrue(limiter.tryAcquire("203.0.113.1", START));
    assertTrue(limiter.tryAcquire("203.0.113.1", START.plusSeconds(1)));
    assertFalse(limiter.tryAcquire("203.0.113.1", START.plusSeconds(2)));
    assertTrue(limiter.tryAcquire("203.0.113.2", START.plusSeconds(3)));
  }

  @Test
  void clientCanSendAgainAfterTheWindow() {
    SubmissionLimiter limiter = new SubmissionLimiter(1, 10, Duration.ofHours(1));

    assertTrue(limiter.tryAcquire("203.0.113.1", START));
    assertFalse(limiter.tryAcquire("203.0.113.1", START.plus(Duration.ofMinutes(59))));
    assertTrue(limiter.tryAcquire("203.0.113.1", START.plus(Duration.ofMinutes(61))));
  }

  @Test
  void totalLimitHoldsForAllClients() {
    SubmissionLimiter limiter = new SubmissionLimiter(5, 2, Duration.ofHours(1));

    assertTrue(limiter.tryAcquire("203.0.113.1", START));
    assertTrue(limiter.tryAcquire("203.0.113.2", START));
    assertFalse(limiter.tryAcquire("203.0.113.3", START));
    assertTrue(limiter.tryAcquire("203.0.113.3", START.plus(Duration.ofHours(2))));
  }

  @Test
  void refusedMessageIsNotCounted() {
    SubmissionLimiter limiter = new SubmissionLimiter(1, 10, Duration.ofHours(1));

    assertTrue(limiter.tryAcquire("203.0.113.1", START));

    for (int attempt = 1; attempt <= 5; attempt++) {
      assertFalse(limiter.tryAcquire("203.0.113.1", START.plus(Duration.ofMinutes(attempt))));
    }

    assertTrue(limiter.tryAcquire("203.0.113.1", START.plus(Duration.ofMinutes(61))));
  }
}
