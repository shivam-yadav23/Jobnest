package com.jobnest.repository;

import com.jobnest.config.TextSearchFunctionContributor;
import com.jobnest.entity.ExamUpdate;
import com.jobnest.entity.ExamUpdateStatus;
import com.jobnest.entity.ExamUpdateType;
import jakarta.persistence.criteria.Predicate;
import java.util.ArrayList;
import java.util.List;
import org.springframework.data.jpa.domain.Specification;

public final class ExamUpdateSpecifications {

    private ExamUpdateSpecifications() {
    }

    public static Specification<ExamUpdate> matches(ExamUpdateType type, ExamUpdateStatus status, String text) {
        String searchQuery = JobSpecifications.toSearchQuery(text);
        return (update, query, cb) -> {
            List<Predicate> rules = new ArrayList<>();
            if (type != null) {
                rules.add(cb.equal(update.get("type"), type));
            }
            if (status != null) {
                rules.add(cb.equal(update.get("status"), status));
            }
            if (!searchQuery.isEmpty()) {
                rules.add(cb.isTrue(cb.function(TextSearchFunctionContributor.MATCHES_TEXT, Boolean.class,
                        update.get("searchVector"), cb.literal(searchQuery))));
            }
            return cb.and(rules.toArray(Predicate[]::new));
        };
    }
}
