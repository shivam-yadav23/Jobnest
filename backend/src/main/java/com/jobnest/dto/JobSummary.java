package com.jobnest.dto;

import com.jobnest.entity.JobStatus;
import com.jobnest.entity.Sector;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public record JobSummary(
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
        Instant publishedAt) {
}
