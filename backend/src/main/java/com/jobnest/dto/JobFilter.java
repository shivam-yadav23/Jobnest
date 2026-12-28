package com.jobnest.dto;

import com.jobnest.entity.Sector;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;

public record JobFilter(
        @Size(max = 100, message = "Please use a shorter search") String q,
        Sector sector,
        @Size(max = 40) List<String> category,
        @Size(max = 40) List<String> qualification,
        @Size(max = 40) List<String> state,
        @Size(max = 160) String organisation,
        @Pattern(regexp = CLOSING_WEEK + "|" + CLOSING_MONTH, message = "Use 7d or month") String closing,
        @Min(0) Integer minVacancies,
        @Min(0) Integer maxVacancies,
        @Min(14) @Max(100) Integer age,
        @Pattern(regexp = SORT_NEWEST + "|" + SORT_LAST_DATE + "|" + SORT_VACANCIES,
                message = "Use newest, lastDate or vacancies") String sort,
        @Min(1) @Max(10_000) Integer page,
        @Min(1) @Max(50) Integer size) {

    public static final String CLOSING_WEEK = "7d";
    public static final String CLOSING_MONTH = "month";
    public static final String SORT_NEWEST = "newest";
    public static final String SORT_LAST_DATE = "lastDate";
    public static final String SORT_VACANCIES = "vacancies";

    public JobFilter {
        category = category == null ? List.of() : category;
        qualification = qualification == null ? List.of() : qualification;
        state = state == null ? List.of() : state;
        closing = emptyToNull(closing);
        sort = emptyToNull(sort) == null ? SORT_NEWEST : sort;
        page = page == null ? 1 : page;
        size = size == null ? 20 : size;
    }

    private static String emptyToNull(String value) {
        return value == null || value.isEmpty() ? null : value;
    }
}
