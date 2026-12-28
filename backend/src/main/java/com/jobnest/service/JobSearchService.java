package com.jobnest.service;

import com.jobnest.dto.JobDetail;
import com.jobnest.dto.JobFilter;
import com.jobnest.dto.JobSummary;
import com.jobnest.dto.PageResponse;
import com.jobnest.entity.Job;
import com.jobnest.entity.JobStatus;
import com.jobnest.entity.Lookup;
import com.jobnest.exception.JobNotFoundException;
import com.jobnest.mapper.JobMapper;
import com.jobnest.repository.JobRepository;
import com.jobnest.repository.JobSpecifications;
import java.time.Clock;
import java.time.LocalDate;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Limit;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class JobSearchService {

    static final int RELATED_JOBS = 4;

    private final JobRepository jobs;
    private final JobMapper mapper;
    private final Clock clock;

    public PageResponse<JobSummary> search(JobFilter filter) {
        LocalDate today = LocalDate.now(clock);
        var page = jobs.findAll(
                JobSpecifications.visibleOn(today).and(JobSpecifications.matches(filter, today)),
                PageRequest.of(filter.page() - 1, filter.size(), sortBy(filter.sort())));
        return PageResponse.of(page, mapper::toSummary);
    }

    public JobDetail findBySlug(String slug) {
        Job job = jobs.findBySlugAndStatusNot(slug, JobStatus.DRAFT).orElseThrow(JobNotFoundException::new);
        List<String> qualifications = job.getQualifications().stream().map(Lookup::getCode).toList();
        List<Job> related = jobs.findRelated(job.getId(), job.getCategory().getCode(), job.getState().getCode(),
                qualifications, LocalDate.now(clock), Limit.of(RELATED_JOBS));
        return mapper.toDetail(job, related);
    }

    private Sort sortBy(String sort) {
        return switch (sort) {
            case JobFilter.SORT_LAST_DATE -> Sort.by(Sort.Order.asc("lastDate").nullsLast(), Sort.Order.asc("id"));
            case JobFilter.SORT_VACANCIES -> Sort.by(Sort.Order.desc("vacancies").nullsLast(), Sort.Order.desc("id"));
            default -> Sort.by(Sort.Order.desc("publishedAt"), Sort.Order.desc("id"));
        };
    }
}
