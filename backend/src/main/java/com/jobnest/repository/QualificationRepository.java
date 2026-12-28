package com.jobnest.repository;

import com.jobnest.entity.Qualification;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface QualificationRepository extends JpaRepository<Qualification, String> {

    List<Qualification> findAllByOrderBySortOrder();
}
