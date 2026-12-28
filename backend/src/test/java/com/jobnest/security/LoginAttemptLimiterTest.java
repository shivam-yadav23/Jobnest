package com.jobnest.security;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.jobnest.exception.TooManyLoginAttemptsException;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class LoginAttemptLimiterTest {

    private static final Instant START = Instant.parse("2026-06-15T00:00:00Z");

    private final Clock clock = mock();
    private final LoginAttemptLimiter limiter = new LoginAttemptLimiter(clock);

    @BeforeEach
    void setUp() {
        when(clock.instant()).thenReturn(START);
    }

    @Test
    void blocksOnlyTheClientThatKeepsFailing() {
        fail("a", LoginAttemptLimiter.MAX_FAILURES);
        assertThatThrownBy(() -> limiter.checkAllowed("a")).isInstanceOf(TooManyLoginAttemptsException.class);
        assertThatCode(() -> limiter.checkAllowed("b")).doesNotThrowAnyException();
    }

    @Test
    void allowsAgainAfterTheWindow() {
        fail("a", LoginAttemptLimiter.MAX_FAILURES);
        when(clock.instant()).thenReturn(START.plus(LoginAttemptLimiter.WINDOW).plus(Duration.ofSeconds(1)));
        assertThatCode(() -> limiter.checkAllowed("a")).doesNotThrowAnyException();
    }

    @Test
    void aSuccessfulLoginClearsFailures() {
        fail("a", LoginAttemptLimiter.MAX_FAILURES - 1);
        limiter.recordSuccess("a");
        fail("a", 1);
        assertThatCode(() -> limiter.checkAllowed("a")).doesNotThrowAnyException();
    }

    private void fail(String client, int times) {
        for (int i = 0; i < times; i++) {
            limiter.recordFailure(client);
        }
    }
}
