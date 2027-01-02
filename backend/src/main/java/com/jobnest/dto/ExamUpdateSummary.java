package com.jobnest.dto;

import com.jobnest.entity.ExamUpdateType;
import java.time.Instant;
import java.time.LocalDate;

public record ExamUpdateSummary(
        String slug,
        ExamUpdateType type,
        String title,
        String organisation,
        LocalDate examDate,
        Instant publishedAt) {
}
