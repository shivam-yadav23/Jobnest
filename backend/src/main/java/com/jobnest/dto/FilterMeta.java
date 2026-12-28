package com.jobnest.dto;

import com.jobnest.entity.Sector;
import java.util.List;

public record FilterMeta(
        long totalJobs,
        List<SectorCount> sectors,
        List<LookupCount> categories,
        List<LookupCount> qualifications,
        List<LookupCount> states,
        List<OrganisationCount> organisations) {

    public record SectorCount(Sector sector, long count) {
    }

    public record LookupCount(String code, String nameEn, String nameHi, long count) {
    }

    public record OrganisationCount(String name, long count) {
    }
}
