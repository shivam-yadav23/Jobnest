package com.jobnest.dto;

import com.jobnest.entity.ExamUpdateStatus;
import jakarta.validation.constraints.NotNull;

public record ExamUpdateStatusRequest(@NotNull(message = "Status is required") ExamUpdateStatus status) {
}
