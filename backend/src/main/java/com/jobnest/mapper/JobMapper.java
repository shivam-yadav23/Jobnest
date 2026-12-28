package com.jobnest.mapper;

import com.jobnest.dto.AdminJob;
import com.jobnest.dto.JobDetail;
import com.jobnest.dto.JobSummary;
import com.jobnest.dto.LookupItem;
import com.jobnest.entity.Job;
import com.jobnest.entity.Lookup;
import java.time.Clock;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import org.springframework.stereotype.Component;

@Component
public class JobMapper {

    private final Clock clock;

    public JobMapper(Clock clock) {
        this.clock = clock;
    }

    public JobSummary toSummary(Job job) {
        return new JobSummary(job.getSlug(), job.getTitle(), job.getOrganisation(), job.getSector(),
                toItem(job.getCategory()), qualifications(job), toItem(job.getState()), job.getVacancies(),
                job.getAgeMin(), job.getAgeMax(), job.getSalary(), job.getStartDate(), job.getLastDate(),
                job.statusOn(LocalDate.now(clock)), job.getPublishedAt());
    }

    public JobDetail toDetail(Job job, List<Job> relatedJobs) {
        return new JobDetail(job.getSlug(), job.getTitle(), job.getOrganisation(), job.getSector(),
                toItem(job.getCategory()), qualifications(job), toItem(job.getState()), job.getVacancies(),
                job.getAgeMin(), job.getAgeMax(), job.getSalary(), job.getStartDate(), job.getLastDate(),
                job.statusOn(LocalDate.now(clock)), job.getPublishedAt(), job.getApplicationFee(), job.getApplyUrl(),
                job.getOfficialNotificationUrl(), job.getDescription(), job.getHowToApply(), job.getUpdatedAt(),
                relatedJobs.stream().map(this::toSummary).toList());
    }

    public AdminJob toAdmin(Job job) {
        return new AdminJob(job.getId(), job.getSlug(), job.getTitle(), job.getOrganisation(), job.getSector(),
                toItem(job.getCategory()), qualifications(job), toItem(job.getState()), job.getVacancies(),
                job.getAgeMin(), job.getAgeMax(), job.getSalary(), job.getStartDate(), job.getLastDate(),
                job.getStatus(), job.getPublishedAt(), job.getApplicationFee(), job.getApplyUrl(),
                job.getOfficialNotificationUrl(), job.getDescription(), job.getHowToApply(), job.getExternalRef(),
                job.getCreatedAt(), job.getUpdatedAt());
    }

    private List<LookupItem> qualifications(Job job) {
        return job.getQualifications().stream()
                .sorted(Comparator.comparingInt(Lookup::getSortOrder))
                .map(this::toItem)
                .toList();
    }

    private LookupItem toItem(Lookup lookup) {
        return new LookupItem(lookup.getCode(), lookup.getNameEn(), lookup.getNameHi());
    }
}
