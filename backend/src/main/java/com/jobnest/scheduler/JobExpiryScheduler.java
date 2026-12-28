package com.jobnest.scheduler;

import com.jobnest.config.ClockConfig;
import com.jobnest.service.JobExpiryService;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class JobExpiryScheduler {

    private final JobExpiryService expiryService;

    @EventListener(ApplicationReadyEvent.class)
    public void onStartup() {
        expiryService.expireClosedJobs();
    }

    @Scheduled(cron = "${jobnest.expiry.cron}", zone = ClockConfig.INDIA_ZONE)
    public void everyNight() {
        expiryService.expireClosedJobs();
    }
}
