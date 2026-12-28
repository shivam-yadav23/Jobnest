package com.jobnest.controller;

import com.jobnest.dto.FilterMeta;
import com.jobnest.service.FilterMetaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/meta")
@RequiredArgsConstructor
@Tag(name = "Filters")
public class MetaController {

    private final FilterMetaService filterMetaService;

    @GetMapping("/filters")
    @Operation(summary = "List filter options with live job counts")
    FilterMeta getFilters() {
        return filterMetaService.getFilters();
    }
}
