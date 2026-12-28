package com.jobnest.controller;

import com.jobnest.config.SecurityConfig;
import com.jobnest.dto.AdminJob;
import com.jobnest.dto.JobRequest;
import com.jobnest.dto.PageResponse;
import com.jobnest.dto.StatusRequest;
import com.jobnest.entity.JobStatus;
import com.jobnest.service.JobAdminService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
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
@RequestMapping("/api/admin/jobs")
@RequiredArgsConstructor
@Tag(name = "Admin jobs")
@SecurityRequirement(name = "adminSession")
public class AdminJobController {

    private final JobAdminService adminService;

    @GetMapping
    @Operation(summary = "List jobs of every status")
    PageResponse<AdminJob> list(@RequestParam(required = false) JobStatus status,
                                @RequestParam(required = false) String q,
                                @RequestParam(defaultValue = "1") @Min(1) @Max(10_000) int page,
                                @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size) {
        return adminService.list(status, q, page, size);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get one job")
    AdminJob get(@PathVariable Long id) {
        return adminService.get(id);
    }

    @PostMapping
    @Operation(summary = "Create a job. Jobs created with an API key are always saved as drafts.")
    @SecurityRequirement(name = "adminSession")
    @SecurityRequirement(name = "botApiKey")
    ResponseEntity<AdminJob> create(@Valid @RequestBody JobRequest body, HttpServletRequest request) {
        if (request.isUserInRole(SecurityConfig.ROLE_BOT)) {
            var result = adminService.createFromBot(body);
            return result.created() ? created(result.job()) : ResponseEntity.ok(result.job());
        }
        return created(adminService.create(body));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Replace a job's details. The status does not change.")
    AdminJob update(@PathVariable Long id, @Valid @RequestBody JobRequest body) {
        return adminService.update(id, body);
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Publish, expire or unpublish a job")
    AdminJob changeStatus(@PathVariable Long id, @Valid @RequestBody StatusRequest body) {
        return adminService.changeStatus(id, body.status());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete a job")
    void delete(@PathVariable Long id) {
        adminService.delete(id);
    }

    private ResponseEntity<AdminJob> created(AdminJob job) {
        return ResponseEntity.created(URI.create("/api/admin/jobs/" + job.id())).body(job);
    }
}
