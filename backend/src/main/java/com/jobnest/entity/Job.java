package com.jobnest.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.ManyToOne;
import java.time.Instant;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.Set;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.type.SqlTypes;

@Entity
@Getter
@Setter
public class Job {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Setter(AccessLevel.NONE)
    private Long id;

    private String slug;

    private String title;

    private String organisation;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    private Sector sector;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_code")
    private Category category;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "state_code")
    private State state;

    @ManyToMany
    @JoinTable(name = "job_qualification",
            joinColumns = @JoinColumn(name = "job_id"),
            inverseJoinColumns = @JoinColumn(name = "qualification_code"))
    private Set<Qualification> qualifications = new HashSet<>();

    private Integer vacancies;

    @JdbcTypeCode(SqlTypes.SMALLINT)
    private Integer ageMin;

    @JdbcTypeCode(SqlTypes.SMALLINT)
    private Integer ageMax;

    private String salary;

    private String applicationFee;

    private LocalDate startDate;

    private LocalDate lastDate;

    private String applyUrl;

    private String officialNotificationUrl;

    @JdbcTypeCode(SqlTypes.LONGVARCHAR)
    private String description;

    @JdbcTypeCode(SqlTypes.LONGVARCHAR)
    private String howToApply;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    private JobStatus status = JobStatus.DRAFT;

    private String externalRef;

    private Instant publishedAt;

    @CreationTimestamp
    @Setter(AccessLevel.NONE)
    private Instant createdAt;

    @UpdateTimestamp
    @Setter(AccessLevel.NONE)
    private Instant updatedAt;

    @Column(insertable = false, updatable = false, columnDefinition = "tsvector")
    @Getter(AccessLevel.NONE)
    @Setter(AccessLevel.NONE)
    private String searchVector;

    public boolean isClosedOn(LocalDate today) {
        return lastDate != null && lastDate.isBefore(today);
    }

    public JobStatus statusOn(LocalDate today) {
        return status == JobStatus.LIVE && isClosedOn(today) ? JobStatus.EXPIRED : status;
    }
}
