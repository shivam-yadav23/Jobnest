package com.jobnest.repository;

import com.jobnest.entity.Job;
import com.jobnest.entity.JobStatus;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Limit;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

public interface JobRepository extends JpaRepository<Job, Long>, JpaSpecificationExecutor<Job> {

    @Override
    @EntityGraph(attributePaths = {"category", "state"})
    Page<Job> findAll(Specification<Job> specification, Pageable pageable);

    @EntityGraph(attributePaths = {"category", "state"})
    Optional<Job> findBySlugAndStatusNot(String slug, JobStatus status);

    Optional<Job> findByExternalRef(String externalRef);

    boolean existsBySlug(String slug);

    @Query("""
            select j from Job j
            join fetch j.category
            join fetch j.state
            where j.status = com.jobnest.entity.JobStatus.LIVE
              and (j.lastDate is null or j.lastDate >= :today)
              and j.id <> :jobId
            order by
              case when j.category.code = :category then 0 else 1 end,
              case when j.state.code = :state then 0 else 1 end,
              case when exists (
                  select 1 from Job same join same.qualifications q
                  where same.id = j.id and q.code in :qualifications) then 0 else 1 end,
              j.publishedAt desc,
              j.id desc
            """)
    List<Job> findRelated(Long jobId, String category, String state, Collection<String> qualifications,
                          LocalDate today, Limit limit);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("""
            update Job j
            set j.status = com.jobnest.entity.JobStatus.EXPIRED, j.updatedAt = :now
            where j.status = com.jobnest.entity.JobStatus.LIVE and j.lastDate < :today
            """)
    int expireJobsClosedBefore(LocalDate today, Instant now);

    @Query("""
            select j.category.code as name, count(j) as total from Job j
            where j.status = com.jobnest.entity.JobStatus.LIVE and (j.lastDate is null or j.lastDate >= :today)
            group by j.category.code
            """)
    List<ValueCount> countLiveByCategory(LocalDate today);

    @Query("""
            select j.state.code as name, count(j) as total from Job j
            where j.status = com.jobnest.entity.JobStatus.LIVE and (j.lastDate is null or j.lastDate >= :today)
            group by j.state.code
            """)
    List<ValueCount> countLiveByState(LocalDate today);

    @Query("""
            select q.code as name, count(j) as total from Job j join j.qualifications q
            where j.status = com.jobnest.entity.JobStatus.LIVE and (j.lastDate is null or j.lastDate >= :today)
            group by q.code
            """)
    List<ValueCount> countLiveByQualification(LocalDate today);

    @Query("""
            select cast(j.sector as string) as name, count(j) as total from Job j
            where j.status = com.jobnest.entity.JobStatus.LIVE and (j.lastDate is null or j.lastDate >= :today)
            group by j.sector
            """)
    List<ValueCount> countLiveBySector(LocalDate today);

    @Query("""
            select j.organisation as name, count(j) as total from Job j
            where j.status = com.jobnest.entity.JobStatus.LIVE and (j.lastDate is null or j.lastDate >= :today)
            group by j.organisation
            order by j.organisation
            """)
    List<ValueCount> countLiveByOrganisation(LocalDate today);

    interface ValueCount {

        String getName();

        Long getTotal();
    }
}
