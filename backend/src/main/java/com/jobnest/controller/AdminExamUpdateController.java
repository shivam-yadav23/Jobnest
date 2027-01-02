package com.jobnest.controller;

import com.jobnest.dto.AdminExamUpdate;
import com.jobnest.dto.ExamUpdateRequest;
import com.jobnest.dto.ExamUpdateStatusRequest;
import com.jobnest.dto.PageResponse;
import com.jobnest.entity.ExamUpdateStatus;
import com.jobnest.entity.ExamUpdateType;
import com.jobnest.service.ExamUpdateAdminService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import java.net.URI;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/updates")
@RequiredArgsConstructor
@Tag(name = "Admin results, admit cards and answer keys")
@SecurityRequirement(name = "adminSession")
public class AdminExamUpdateController {

    private final ExamUpdateAdminService adminService;

    @GetMapping
    @Operation(summary = "List updates of every status")
    PageResponse<AdminExamUpdate> list(@RequestParam(required = false) ExamUpdateType type,
                                       @RequestParam(required = false) ExamUpdateStatus status,
                                       @RequestParam(required = false) String q,
                                       @RequestParam(defaultValue = "1") @Min(1) @Max(10_000) int page,
                                       @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size) {
        return adminService.list(type, status, q, page, size);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get one update")
    AdminExamUpdate get(@PathVariable Long id) {
        return adminService.get(id);
    }

    @PostMapping
    @Operation(summary = "Create an update")
    ResponseEntity<AdminExamUpdate> create(@Valid @RequestBody ExamUpdateRequest body) {
        AdminExamUpdate update = adminService.create(body);
        return ResponseEntity.created(URI.create("/api/admin/updates/" + update.id())).body(update);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Replace an update's details. The status does not change.")
    AdminExamUpdate update(@PathVariable Long id, @Valid @RequestBody ExamUpdateRequest body) {
        return adminService.update(id, body);
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Publish or unpublish an update")
    AdminExamUpdate changeStatus(@PathVariable Long id, @Valid @RequestBody ExamUpdateStatusRequest body) {
        return adminService.changeStatus(id, body.status());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete an update")
    void delete(@PathVariable Long id) {
        adminService.delete(id);
    }
}
