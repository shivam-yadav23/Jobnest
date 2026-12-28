package com.jobnest.security;

import com.jobnest.exception.TooManyLoginAttemptsException;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Component;

@Component
public class LoginAttemptLimiter {

    static final int MAX_FAILURES = 5;
    static final Duration WINDOW = Duration.ofMinutes(15);

    private final Map<String, Attempts> attemptsByClient = new ConcurrentHashMap<>();
    private final Clock clock;

    public LoginAttemptLimiter(Clock clock) {
        this.clock = clock;
    }

    public void checkAllowed(String client) {
        Attempts attempts = attemptsByClient.get(client);
        if (attempts != null && attempts.failures() >= MAX_FAILURES && !isOver(attempts)) {
            throw new TooManyLoginAttemptsException();
        }
    }

    public void recordFailure(String client) {
        attemptsByClient.values().removeIf(this::isOver);
        attemptsByClient.merge(client, new Attempts(1, clock.instant()),
                (current, first) -> new Attempts(current.failures() + 1, clock.instant()));
    }

    public void recordSuccess(String client) {
        attemptsByClient.remove(client);
    }

    private boolean isOver(Attempts attempts) {
        return attempts.lastFailure().plus(WINDOW).isBefore(clock.instant());
    }

    private record Attempts(int failures, Instant lastFailure) {
    }
}
