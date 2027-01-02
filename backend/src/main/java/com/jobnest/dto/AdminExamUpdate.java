package com.jobnest.dto;

import com.jobnest.entity.ExamUpdateStatus;
import com.jobnest.entity.ExamUpdateType;
import java.time.Instant;
import java.time.LocalDate;

public record AdminExamUpdate(
        Long id,
        String slug,
        ExamUpdateType type,
        String title,
        String organisation,
        LocalDate examDate,
        String linkUrl,
        String noticeUrl,
        String description,
        ExamUpdateStatus status,
        Instant publishedAt,
        Instant createdAt,
        Instant updatedAt) {
}
