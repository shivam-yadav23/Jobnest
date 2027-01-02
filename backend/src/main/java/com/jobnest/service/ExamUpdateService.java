package com.jobnest.service;

import com.jobnest.dto.ExamUpdateDetail;
import com.jobnest.dto.ExamUpdateSummary;
import com.jobnest.dto.PageResponse;
import com.jobnest.entity.ExamUpdateStatus;
import com.jobnest.entity.ExamUpdateType;
import com.jobnest.exception.ExamUpdateNotFoundException;
import com.jobnest.mapper.ExamUpdateMapper;
import com.jobnest.repository.ExamUpdateRepository;
import com.jobnest.repository.ExamUpdateSpecifications;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ExamUpdateService {

    private final ExamUpdateRepository updates;
    private final ExamUpdateMapper mapper;

    public PageResponse<ExamUpdateSummary> search(ExamUpdateType type, String q, int page, int size) {
        var found = updates.findAll(
                ExamUpdateSpecifications.matches(type, ExamUpdateStatus.LIVE, q),
                PageRequest.of(page - 1, size, Sort.by(Sort.Order.desc("publishedAt"), Sort.Order.desc("id"))));
        return PageResponse.of(found, mapper::toSummary);
    }

    public ExamUpdateDetail findBySlug(String slug) {
        return updates.findBySlugAndStatus(slug, ExamUpdateStatus.LIVE)
                .map(mapper::toDetail)
                .orElseThrow(ExamUpdateNotFoundException::new);
    }
}
