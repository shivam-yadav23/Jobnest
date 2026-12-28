package com.jobnest.service;

import static com.jobnest.service.TestJobs.TODAY;
import static com.jobnest.service.TestJobs.request;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.jobnest.entity.Category;
import com.jobnest.entity.Job;
import com.jobnest.entity.JobStatus;
import com.jobnest.entity.Qualification;
import com.jobnest.entity.State;
import com.jobnest.exception.InvalidReferenceException;
import com.jobnest.exception.JobNotFoundException;
import com.jobnest.exception.JobRuleException;
import com.jobnest.mapper.JobMapper;
import com.jobnest.repository.CategoryRepository;
import com.jobnest.repository.JobRepository;
import com.jobnest.repository.QualificationRepository;
import com.jobnest.repository.StateRepository;
import java.time.Instant;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class JobAdminServiceTest {

    private final JobRepository jobs = mock();
    private final CategoryRepository categories = mock();
    private final QualificationRepository qualifications = mock();
    private final StateRepository states = mock();
    private final SlugService slugs = new SlugService(jobs);
    private final JobAdminService service = new JobAdminService(jobs, categories, qualifications, states, slugs,
            new JobMapper(TestJobs.CLOCK), TestJobs.CLOCK);

    @BeforeEach
    void setUp() {
        lenient().when(categories.findById("banking"))
                .thenReturn(Optional.of(new Category("banking", "Banking", null, 1)));
        lenient().when(states.findById("delhi")).thenReturn(Optional.of(new State("delhi", "Delhi", null, 1)));
        lenient().when(qualifications.findById("graduate"))
                .thenReturn(Optional.of(new Qualification("graduate", "Graduate", null, 1)));
        lenient().when(jobs.saveAndFlush(any(Job.class))).thenAnswer(call -> call.getArgument(0));
    }

    @Test
    void savesADraftUnlessAskedToPublish() {
        var job = service.create(request("Clerk", TODAY, null, false));
        assertThat(job.status()).isEqualTo(JobStatus.DRAFT);
        assertThat(job.publishedAt()).isNull();
        assertThat(job.salary()).isNull();
    }

    @Test
    void publishesAJobThatClosesToday() {
        var job = service.create(request("Clerk", TODAY, null, true));
        assertThat(job.status()).isEqualTo(JobStatus.LIVE);
        assertThat(job.publishedAt()).isEqualTo(TestJobs.CLOCK.instant());
    }

    @Test
    void refusesToPublishAfterTheLastDate() {
        assertThatThrownBy(() -> service.create(request("Clerk", TODAY.minusDays(1), null, true)))
                .isInstanceOf(JobRuleException.class);
        verify(jobs, never()).saveAndFlush(any());
    }

    @Test
    void botJobsAreAlwaysDrafts() {
        var result = service.createFromBot(request("Clerk", TODAY, "notice-1", true));
        assertThat(result.created()).isTrue();
        assertThat(result.job().status()).isEqualTo(JobStatus.DRAFT);
    }

    @Test
    void botRetryReturnsTheExistingJob() {
        when(jobs.findByExternalRef("notice-1")).thenReturn(Optional.of(existing(JobStatus.LIVE)));
        var result = service.createFromBot(request("Clerk", TODAY, "notice-1", true));
        assertThat(result.created()).isFalse();
        assertThat(result.job().slug()).isEqualTo("old-slug");
        verify(jobs, never()).saveAndFlush(any());
    }

    @Test
    void keepsTheSlugOfAPublishedJobWhenRenamed() {
        when(jobs.findById(1L)).thenReturn(Optional.of(existing(JobStatus.LIVE)));
        assertThat(service.update(1L, request("New title", TODAY, null, false)).slug()).isEqualTo("old-slug");
    }

    @Test
    void refreshesTheSlugOfADraftWhenRenamed() {
        when(jobs.findById(1L)).thenReturn(Optional.of(existing(JobStatus.DRAFT)));
        assertThat(service.update(1L, request("New title", TODAY, null, false)).slug())
                .isEqualTo("new-title-test-bank");
    }

    @Test
    void movingTheLastDateIntoThePastExpiresALiveJob() {
        when(jobs.findById(1L)).thenReturn(Optional.of(existing(JobStatus.LIVE)));
        assertThat(service.update(1L, request("Clerk", TODAY.minusDays(1), null, false)).status())
                .isEqualTo(JobStatus.EXPIRED);
    }

    @Test
    void republishingKeepsTheFirstPublishDate() {
        Job job = existing(JobStatus.EXPIRED);
        Instant firstPublished = job.getPublishedAt();
        when(jobs.findById(1L)).thenReturn(Optional.of(job));
        var updated = service.changeStatus(1L, JobStatus.LIVE);
        assertThat(updated.status()).isEqualTo(JobStatus.LIVE);
        assertThat(updated.publishedAt()).isEqualTo(firstPublished);
    }

    @Test
    void aDraftCannotBeExpired() {
        when(jobs.findById(1L)).thenReturn(Optional.of(existing(JobStatus.DRAFT)));
        assertThatThrownBy(() -> service.changeStatus(1L, JobStatus.EXPIRED)).isInstanceOf(JobRuleException.class);
    }

    @Test
    void reportsUnknownCodesAndJobs() {
        when(states.findById("delhi")).thenReturn(Optional.empty());
        assertThatThrownBy(() -> service.create(request("Clerk", TODAY, null, false)))
                .isInstanceOf(InvalidReferenceException.class).hasMessageContaining("delhi");
        assertThatThrownBy(() -> service.get(99L)).isInstanceOf(JobNotFoundException.class);
    }

    private Job existing(JobStatus status) {
        Job job = new Job();
        job.setSlug("old-slug");
        job.setTitle("Clerk");
        job.setOrganisation("Test Bank");
        job.setCategory(new Category("banking", "Banking", null, 1));
        job.setState(new State("delhi", "Delhi", null, 1));
        job.setLastDate(TODAY.plusDays(5));
        job.setStatus(status);
        if (status != JobStatus.DRAFT) {
            job.setPublishedAt(Instant.parse("2026-06-01T00:00:00Z"));
        }
        return job;
    }
}
