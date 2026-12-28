package com.jobnest.controller;

import com.jobnest.dto.JobDetail;
import com.jobnest.dto.JobFilter;
import com.jobnest.dto.JobSummary;
import com.jobnest.dto.PageResponse;
import com.jobnest.service.JobSearchService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/jobs")
@RequiredArgsConstructor
@Tag(name = "Jobs")
public class JobController {

    private final JobSearchService searchService;

    @GetMapping
    @Operation(summary = "Search live jobs")
    PageResponse<JobSummary> search(@Valid @ModelAttribute @ParameterObject JobFilter filter) {
        return searchService.search(filter);
    }

    @GetMapping("/{slug}")
    @Operation(summary = "Get one job with 4 related jobs")
    JobDetail getBySlug(@PathVariable String slug) {
        return searchService.findBySlug(slug);
    }
}
