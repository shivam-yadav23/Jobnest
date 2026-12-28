package com.jobnest.service;

import com.jobnest.dto.AdminJob;
import com.jobnest.dto.JobRequest;
import com.jobnest.dto.PageResponse;
import com.jobnest.entity.Job;
import com.jobnest.entity.JobStatus;
import com.jobnest.entity.Qualification;
import com.jobnest.exception.InvalidReferenceException;
import com.jobnest.exception.JobNotFoundException;
import com.jobnest.exception.JobRuleException;
import com.jobnest.mapper.JobMapper;
import com.jobnest.repository.CategoryRepository;
import com.jobnest.repository.JobRepository;
import com.jobnest.repository.JobSpecifications;
import com.jobnest.repository.QualificationRepository;
import com.jobnest.repository.StateRepository;
import java.time.Clock;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.Optional;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class JobAdminService {

    private final JobRepository jobs;
    private final CategoryRepository categories;
    private final QualificationRepository qualifications;
    private final StateRepository states;
    private final SlugService slugs;
    private final JobMapper mapper;
    private final Clock clock;

    public record CreateResult(AdminJob job, boolean created) {
    }

    @Transactional(readOnly = true)
    public PageResponse<AdminJob> list(JobStatus status, String q, int page, int size) {
        var found = jobs.findAll(
                JobSpecifications.hasStatus(status).and(JobSpecifications.matchesText(q)),
                PageRequest.of(page - 1, size, Sort.by(Sort.Order.desc("updatedAt"), Sort.Order.desc("id"))));
        return PageResponse.of(found, mapper::toAdmin);
    }

    @Transactional(readOnly = true)
    public AdminJob get(Long id) {
        return mapper.toAdmin(find(id));
    }

    public AdminJob create(JobRequest request) {
        if (findExisting(request).isPresent()) {
            throw new JobRuleException("A job with this external reference already exists.");
        }
        return mapper.toAdmin(save(request, request.publish()));
    }

    public CreateResult createFromBot(JobRequest request) {
        return findExisting(request)
                .map(existing -> new CreateResult(mapper.toAdmin(existing), false))
                .orElseGet(() -> new CreateResult(mapper.toAdmin(save(request, false)), true));
    }

    public AdminJob update(Long id, JobRequest request) {
        Job job = find(id);
        boolean renamed = !job.getTitle().equals(request.title().strip())
                || !job.getOrganisation().equals(request.organisation().strip());
        if (renamed && job.getPublishedAt() == null) {
            job.setSlug(slugs.createSlug(request.title(), request.organisation()));
        }
        copy(request, job);
        job.setStatus(job.statusOn(today()));
        return mapper.toAdmin(jobs.saveAndFlush(job));
    }

    public AdminJob changeStatus(Long id, JobStatus status) {
        Job job = find(id);
        switch (status) {
            case LIVE -> publish(job);
            case EXPIRED -> expire(job);
            case DRAFT -> job.setStatus(JobStatus.DRAFT);
        }
        return mapper.toAdmin(jobs.saveAndFlush(job));
    }

    public void delete(Long id) {
        jobs.delete(find(id));
    }

    private Job save(JobRequest request, boolean publish) {
        Job job = new Job();
        copy(request, job);
        job.setSlug(slugs.createSlug(request.title(), request.organisation()));
        if (publish) {
            publish(job);
        }
        return jobs.saveAndFlush(job);
    }

    private void publish(Job job) {
        if (job.isClosedOn(today())) {
            throw new JobRuleException("The last date has passed. Change it before publishing this job.");
        }
        if (job.getPublishedAt() == null) {
            job.setPublishedAt(clock.instant());
        }
        job.setStatus(JobStatus.LIVE);
    }

    private void expire(Job job) {
        if (job.getPublishedAt() == null) {
            throw new JobRuleException("Only a published job can be marked as expired.");
        }
        job.setStatus(JobStatus.EXPIRED);
    }

    private void copy(JobRequest request, Job job) {
        job.setTitle(request.title().strip());
        job.setOrganisation(request.organisation().strip());
        job.setSector(request.sector());
        job.setCategory(categories.findById(request.category())
                .orElseThrow(() -> new InvalidReferenceException("category", request.category())));
        job.setState(states.findById(request.state())
                .orElseThrow(() -> new InvalidReferenceException("state", request.state())));
        job.setQualifications(findQualifications(request.qualifications()));
        job.setVacancies(request.vacancies());
        job.setAgeMin(request.ageMin());
        job.setAgeMax(request.ageMax());
        job.setSalary(blankToNull(request.salary()));
        job.setApplicationFee(blankToNull(request.applicationFee()));
        job.setStartDate(request.startDate());
        job.setLastDate(request.lastDate());
        job.setApplyUrl(request.applyUrl());
        job.setOfficialNotificationUrl(request.officialNotificationUrl());
        job.setDescription(request.description().strip());
        job.setHowToApply(blankToNull(request.howToApply()));
        job.setExternalRef(blankToNull(request.externalRef()));
    }

    private Set<Qualification> findQualifications(Set<String> codes) {
        Set<Qualification> found = new HashSet<>();
        for (String code : codes) {
            found.add(qualifications.findById(code)
                    .orElseThrow(() -> new InvalidReferenceException("qualification", code)));
        }
        return found;
    }

    private Optional<Job> findExisting(JobRequest request) {
        return Optional.ofNullable(blankToNull(request.externalRef())).flatMap(jobs::findByExternalRef);
    }

    private Job find(Long id) {
        return jobs.findById(id).orElseThrow(JobNotFoundException::new);
    }

    private LocalDate today() {
        return LocalDate.now(clock);
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.strip();
    }
}
