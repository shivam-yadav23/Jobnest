package com.jobnest.service;

import com.jobnest.repository.JobRepository;
import java.time.Clock;
import java.time.LocalDate;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class JobExpiryService {

    private final JobRepository jobs;
    private final Clock clock;

    @Transactional
    public int expireClosedJobs() {
        int expired = jobs.expireJobsClosedBefore(LocalDate.now(clock), clock.instant());
        log.info("Marked {} jobs as expired", expired);
        return expired;
    }
}
