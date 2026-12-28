package com.jobnest.service;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;

import com.jobnest.repository.JobRepository;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class JobExpiryServiceTest {

    private final JobRepository jobs = mock();

    @ParameterizedTest
    @CsvSource({
            "2026-06-15T18:29:59Z, 2026-06-15",
            "2026-06-15T18:30:00Z, 2026-06-16"
    })
    void theDayChangesAtMidnightInIndia(Instant now, LocalDate expectedToday) {
        Clock clock = Clock.fixed(now, ZoneId.of("Asia/Kolkata"));
        new JobExpiryService(jobs, clock).expireClosedJobs();
        verify(jobs).expireJobsClosedBefore(expectedToday, now);
    }
}
