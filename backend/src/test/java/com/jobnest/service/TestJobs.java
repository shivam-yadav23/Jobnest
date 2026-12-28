package com.jobnest.service;

import com.jobnest.dto.JobRequest;
import com.jobnest.entity.Sector;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Set;

final class TestJobs {

    static final LocalDate TODAY = LocalDate.of(2026, 6, 15);
    static final Clock CLOCK = Clock.fixed(Instant.parse("2026-06-15T06:30:00Z"), ZoneId.of("Asia/Kolkata"));

    private TestJobs() {
    }

    static JobRequest request(String title, LocalDate lastDate, String externalRef, boolean publish) {
        return new JobRequest(title, "Test Bank", Sector.GOVT, "banking", Set.of("graduate"), "delhi", 10, 18, 30,
                "", null, null, lastDate, "https://example.com/apply", null, "Details", null, externalRef, publish);
    }
}
