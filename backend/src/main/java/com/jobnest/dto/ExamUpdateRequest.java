package com.jobnest.dto;

import com.jobnest.entity.ExamUpdateType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record ExamUpdateRequest(
        @NotNull(message = "Type is required") ExamUpdateType type,
        @NotBlank(message = "Title is required") @Size(max = 200) String title,
        @NotBlank(message = "Organisation is required") @Size(max = 160) String organisation,
        LocalDate examDate,
        @NotBlank(message = "Link is required") @Size(max = 1000)
        @Pattern(regexp = JobRequest.WEB_LINK, message = JobRequest.LINK_MESSAGE) String linkUrl,
        @Size(max = 1000)
        @Pattern(regexp = JobRequest.WEB_LINK, message = JobRequest.LINK_MESSAGE) String noticeUrl,
        @Size(max = 20_000) String description,
        Boolean publish) {

    public ExamUpdateRequest {
        publish = Boolean.TRUE.equals(publish);
    }
}
