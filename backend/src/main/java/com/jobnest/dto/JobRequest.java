package com.jobnest.dto;

import com.jobnest.entity.Sector;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.Set;

public record JobRequest(
        @NotBlank(message = "Title is required") @Size(max = 200) String title,
        @NotBlank(message = "Organisation is required") @Size(max = 160) String organisation,
        @NotNull(message = "Sector is required") Sector sector,
        @NotBlank(message = "Category is required") String category,
        @NotEmpty(message = "Choose at least one qualification") Set<@NotBlank String> qualifications,
        @NotBlank(message = "State is required") String state,
        @Positive(message = "Vacancies must be more than 0") Integer vacancies,
        @Min(14) @Max(100) Integer ageMin,
        @Min(14) @Max(100) Integer ageMax,
        @Size(max = 160) String salary,
        @Size(max = 300) String applicationFee,
        LocalDate startDate,
        LocalDate lastDate,
        @NotBlank(message = "Apply link is required") @Size(max = 1000)
        @Pattern(regexp = WEB_LINK, message = LINK_MESSAGE) String applyUrl,
        @Size(max = 1000) @Pattern(regexp = WEB_LINK, message = LINK_MESSAGE) String officialNotificationUrl,
        @NotBlank(message = "Description is required") @Size(max = 20_000) String description,
        @Size(max = 10_000) String howToApply,
        @Size(max = 200) String externalRef,
        Boolean publish) {

    static final String WEB_LINK = "(?i)^https?://\\S+$";
    static final String LINK_MESSAGE = "Enter a full link starting with https://";

    public JobRequest {
        publish = Boolean.TRUE.equals(publish);
    }

    @Schema(hidden = true)
    @AssertTrue(message = "Maximum age must not be below the minimum age")
    public boolean isAgeRangeValid() {
        return ageMin == null || ageMax == null || ageMax >= ageMin;
    }

    @Schema(hidden = true)
    @AssertTrue(message = "Last date must not be before the start date")
    public boolean isDateRangeValid() {
        return startDate == null || lastDate == null || !lastDate.isBefore(startDate);
    }
}
