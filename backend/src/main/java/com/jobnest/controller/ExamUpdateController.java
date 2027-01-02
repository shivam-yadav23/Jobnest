package com.jobnest.controller;

import com.jobnest.dto.ExamUpdateDetail;
import com.jobnest.dto.ExamUpdateSummary;
import com.jobnest.dto.PageResponse;
import com.jobnest.entity.ExamUpdateType;
import com.jobnest.service.ExamUpdateService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/updates")
@RequiredArgsConstructor
@Tag(name = "Results, admit cards and answer keys")
public class ExamUpdateController {

    private final ExamUpdateService updateService;

    @GetMapping
    @Operation(summary = "List published updates, newest first")
    PageResponse<ExamUpdateSummary> search(@RequestParam(required = false) ExamUpdateType type,
                                           @RequestParam(required = false) @Size(max = 100) String q,
                                           @RequestParam(defaultValue = "1") @Min(1) @Max(10_000) int page,
                                           @RequestParam(defaultValue = "20") @Min(1) @Max(50) int size) {
        return updateService.search(type, q, page, size);
    }

    @GetMapping("/{slug}")
    @Operation(summary = "Get one published update")
    ExamUpdateDetail getBySlug(@PathVariable String slug) {
        return updateService.findBySlug(slug);
    }
}
