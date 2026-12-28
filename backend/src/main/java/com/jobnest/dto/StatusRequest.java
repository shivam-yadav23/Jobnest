package com.jobnest.dto;

import com.jobnest.entity.JobStatus;
import jakarta.validation.constraints.NotNull;

public record StatusRequest(@NotNull(message = "Status is required") JobStatus status) {
}
