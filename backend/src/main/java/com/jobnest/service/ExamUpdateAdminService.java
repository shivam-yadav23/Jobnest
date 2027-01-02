package com.jobnest.service;

import com.jobnest.dto.AdminExamUpdate;
import com.jobnest.dto.ExamUpdateRequest;
import com.jobnest.dto.PageResponse;
import com.jobnest.entity.ExamUpdate;
import com.jobnest.entity.ExamUpdateStatus;
import com.jobnest.entity.ExamUpdateType;
import com.jobnest.exception.ExamUpdateNotFoundException;
import com.jobnest.mapper.ExamUpdateMapper;
import com.jobnest.repository.ExamUpdateRepository;
import com.jobnest.repository.ExamUpdateSpecifications;
import java.time.Clock;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class ExamUpdateAdminService {

    private final ExamUpdateRepository updates;
    private final SlugService slugs;
    private final ExamUpdateMapper mapper;
    private final Clock clock;

    @Transactional(readOnly = true)
    public PageResponse<AdminExamUpdate> list(ExamUpdateType type, ExamUpdateStatus status, String q, int page,
                                              int size) {
        var found = updates.findAll(
                ExamUpdateSpecifications.matches(type, status, q),
                PageRequest.of(page - 1, size, Sort.by(Sort.Order.desc("updatedAt"), Sort.Order.desc("id"))));
        return PageResponse.of(found, mapper::toAdmin);
    }

    @Transactional(readOnly = true)
    public AdminExamUpdate get(Long id) {
        return mapper.toAdmin(find(id));
    }

    public AdminExamUpdate create(ExamUpdateRequest request) {
        ExamUpdate update = new ExamUpdate();
        copy(request, update);
        update.setSlug(createSlug(request));
        if (request.publish()) {
            publish(update);
        }
        return mapper.toAdmin(updates.saveAndFlush(update));
    }

    public AdminExamUpdate update(Long id, ExamUpdateRequest request) {
        ExamUpdate update = find(id);
        boolean renamed = !update.getTitle().equals(request.title().strip())
                || !update.getOrganisation().equals(request.organisation().strip());
        if (renamed && update.getPublishedAt() == null) {
            update.setSlug(createSlug(request));
        }
        copy(request, update);
        return mapper.toAdmin(updates.saveAndFlush(update));
    }

    public AdminExamUpdate changeStatus(Long id, ExamUpdateStatus status) {
        ExamUpdate update = find(id);
        if (status == ExamUpdateStatus.LIVE) {
            publish(update);
        } else {
            update.setStatus(status);
        }
        return mapper.toAdmin(updates.saveAndFlush(update));
    }

    public void delete(Long id) {
        updates.delete(find(id));
    }

    private void publish(ExamUpdate update) {
        if (update.getPublishedAt() == null) {
            update.setPublishedAt(clock.instant());
        }
        update.setStatus(ExamUpdateStatus.LIVE);
    }

    private void copy(ExamUpdateRequest request, ExamUpdate update) {
        update.setType(request.type());
        update.setTitle(request.title().strip());
        update.setOrganisation(request.organisation().strip());
        update.setExamDate(request.examDate());
        update.setLinkUrl(request.linkUrl());
        update.setNoticeUrl(request.noticeUrl());
        update.setDescription(request.description() == null || request.description().isBlank()
                ? null
                : request.description().strip());
    }

    private String createSlug(ExamUpdateRequest request) {
        return slugs.createSlug(request.title(), request.organisation(), updates::existsBySlug);
    }

    private ExamUpdate find(Long id) {
        return updates.findById(id).orElseThrow(ExamUpdateNotFoundException::new);
    }
}
