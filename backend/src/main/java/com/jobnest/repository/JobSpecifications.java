package com.jobnest.repository;

import com.jobnest.config.TextSearchFunctionContributor;
import com.jobnest.dto.JobFilter;
import com.jobnest.entity.Job;
import com.jobnest.entity.JobStatus;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;
import org.springframework.data.jpa.domain.Specification;

public final class JobSpecifications {

    private static final int CLOSING_SOON_DAYS = 7;

    private JobSpecifications() {
    }

    public static Specification<Job> visibleOn(LocalDate today) {
        return (job, query, cb) -> cb.and(
                cb.equal(job.get("status"), JobStatus.LIVE),
                cb.or(cb.isNull(job.get("lastDate")), cb.greaterThanOrEqualTo(job.get("lastDate"), today)));
    }

    public static Specification<Job> hasStatus(JobStatus status) {
        return (job, query, cb) -> status == null ? cb.conjunction() : cb.equal(job.get("status"), status);
    }

    public static Specification<Job> matchesText(String text) {
        String searchQuery = toSearchQuery(text);
        return (job, query, cb) -> searchQuery.isEmpty()
                ? cb.conjunction()
                : cb.isTrue(cb.function(TextSearchFunctionContributor.MATCHES_TEXT, Boolean.class,
                        job.get("searchVector"), cb.literal(searchQuery)));
    }

    public static Specification<Job> matches(JobFilter filter, LocalDate today) {
        return matchesText(filter.q()).and((job, query, cb) -> {
            List<Predicate> rules = new ArrayList<>();
            if (filter.sector() != null) {
                rules.add(cb.equal(job.get("sector"), filter.sector()));
            }
            if (!filter.category().isEmpty()) {
                rules.add(job.get("category").get("code").in(filter.category()));
            }
            if (!filter.state().isEmpty()) {
                rules.add(job.get("state").get("code").in(filter.state()));
            }
            if (!filter.qualification().isEmpty()) {
                Subquery<Integer> accepted = query.subquery(Integer.class);
                Root<Job> sameJob = accepted.correlate(job);
                accepted.select(cb.literal(1))
                        .where(sameJob.join("qualifications").get("code").in(filter.qualification()));
                rules.add(cb.exists(accepted));
            }
            if (filter.organisation() != null && !filter.organisation().isBlank()) {
                rules.add(cb.equal(job.get("organisation"), filter.organisation().strip()));
            }
            if (filter.closing() != null) {
                rules.add(cb.between(job.get("lastDate"), today, closingLimit(filter.closing(), today)));
            }
            if (filter.minVacancies() != null) {
                rules.add(cb.greaterThanOrEqualTo(job.get("vacancies"), filter.minVacancies()));
            }
            if (filter.maxVacancies() != null) {
                rules.add(cb.lessThanOrEqualTo(job.get("vacancies"), filter.maxVacancies()));
            }
            if (filter.age() != null) {
                rules.add(acceptsAge(job, cb, filter.age()));
            }
            return cb.and(rules.toArray(Predicate[]::new));
        });
    }

    private static Predicate acceptsAge(Root<Job> job, CriteriaBuilder cb, int age) {
        return cb.and(
                cb.or(cb.isNull(job.get("ageMin")), cb.lessThanOrEqualTo(job.get("ageMin"), age)),
                cb.or(cb.isNull(job.get("ageMax")), cb.greaterThanOrEqualTo(job.get("ageMax"), age)));
    }

    private static LocalDate closingLimit(String closing, LocalDate today) {
        return JobFilter.CLOSING_MONTH.equals(closing)
                ? today.with(TemporalAdjusters.lastDayOfMonth())
                : today.plusDays(CLOSING_SOON_DAYS);
    }

    static String toSearchQuery(String text) {
        if (text == null) {
            return "";
        }
        return Arrays.stream(text.toLowerCase(Locale.ROOT).split("[^\\p{L}\\p{M}\\p{N}]+"))
                .filter(word -> !word.isEmpty())
                .map(word -> word + ":*")
                .collect(Collectors.joining(" & "));
    }
}
