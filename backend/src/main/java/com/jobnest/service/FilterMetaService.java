package com.jobnest.service;

import com.jobnest.dto.FilterMeta;
import com.jobnest.dto.FilterMeta.LookupCount;
import com.jobnest.dto.FilterMeta.OrganisationCount;
import com.jobnest.dto.FilterMeta.SectorCount;
import com.jobnest.entity.Lookup;
import com.jobnest.entity.Sector;
import com.jobnest.repository.CategoryRepository;
import com.jobnest.repository.JobRepository;
import com.jobnest.repository.JobRepository.ValueCount;
import com.jobnest.repository.QualificationRepository;
import com.jobnest.repository.StateRepository;
import java.time.Clock;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class FilterMetaService {

    private final JobRepository jobs;
    private final CategoryRepository categories;
    private final QualificationRepository qualifications;
    private final StateRepository states;
    private final Clock clock;

    public FilterMeta getFilters() {
        LocalDate today = LocalDate.now(clock);
        Map<String, Long> bySector = toMap(jobs.countLiveBySector(today));
        List<SectorCount> sectors = Arrays.stream(Sector.values())
                .map(sector -> new SectorCount(sector, bySector.getOrDefault(sector.name(), 0L)))
                .toList();
        return new FilterMeta(
                sectors.stream().mapToLong(SectorCount::count).sum(),
                sectors,
                withCounts(categories.findAllByOrderBySortOrder(), jobs.countLiveByCategory(today)),
                withCounts(qualifications.findAllByOrderBySortOrder(), jobs.countLiveByQualification(today)),
                withCounts(states.findAllByOrderBySortOrder(), jobs.countLiveByState(today)),
                jobs.countLiveByOrganisation(today).stream()
                        .map(row -> new OrganisationCount(row.getName(), row.getTotal()))
                        .toList());
    }

    private List<LookupCount> withCounts(List<? extends Lookup> items, List<ValueCount> counts) {
        Map<String, Long> byCode = toMap(counts);
        return items.stream()
                .map(item -> new LookupCount(item.getCode(), item.getNameEn(), item.getNameHi(),
                        byCode.getOrDefault(item.getCode(), 0L)))
                .toList();
    }

    private Map<String, Long> toMap(List<ValueCount> counts) {
        return counts.stream().collect(Collectors.toMap(ValueCount::getName, ValueCount::getTotal));
    }
}
