package com.jobnest.repository;

import com.jobnest.entity.State;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StateRepository extends JpaRepository<State, String> {

    List<State> findAllByOrderBySortOrder();
}
