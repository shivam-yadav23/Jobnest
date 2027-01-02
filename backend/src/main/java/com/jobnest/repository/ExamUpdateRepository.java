package com.jobnest.repository;

import com.jobnest.entity.ExamUpdate;
import com.jobnest.entity.ExamUpdateStatus;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface ExamUpdateRepository extends JpaRepository<ExamUpdate, Long>, JpaSpecificationExecutor<ExamUpdate> {

    Optional<ExamUpdate> findBySlugAndStatus(String slug, ExamUpdateStatus status);

    boolean existsBySlug(String slug);
}
