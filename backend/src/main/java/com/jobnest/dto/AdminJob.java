package com.jobnest.dto;

import com.jobnest.entity.JobStatus;
import com.jobnest.entity.Sector;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public record AdminJob(
        Long id,
        String slug,
        String title,
        String organisation,
        Sector sector,
        LookupItem category,
        List<LookupItem> qualifications,
        LookupItem state,
        Integer vacancies,
        Integer ageMin,
        Integer ageMax,
        String salary,
        LocalDate startDate,
        LocalDate lastDate,
        JobStatus status,
        Instant publishedAt,
        String applicationFee,
        String applyUrl,
        String officialNotificationUrl,
        String description,
        String howToApply,
        String externalRef,
        Instant createdAt,
        Instant updatedAt) {
}
