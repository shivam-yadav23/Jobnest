package com.jobnest.mapper;

import com.jobnest.dto.AdminExamUpdate;
import com.jobnest.dto.ExamUpdateDetail;
import com.jobnest.dto.ExamUpdateSummary;
import com.jobnest.entity.ExamUpdate;
import org.springframework.stereotype.Component;

@Component
public class ExamUpdateMapper {

    public ExamUpdateSummary toSummary(ExamUpdate update) {
        return new ExamUpdateSummary(update.getSlug(), update.getType(), update.getTitle(), update.getOrganisation(),
                update.getExamDate(), update.getPublishedAt());
    }

    public ExamUpdateDetail toDetail(ExamUpdate update) {
        return new ExamUpdateDetail(update.getSlug(), update.getType(), update.getTitle(), update.getOrganisation(),
                update.getExamDate(), update.getPublishedAt(), update.getLinkUrl(), update.getNoticeUrl(),
                update.getDescription(), update.getUpdatedAt());
    }

    public AdminExamUpdate toAdmin(ExamUpdate update) {
        return new AdminExamUpdate(update.getId(), update.getSlug(), update.getType(), update.getTitle(),
                update.getOrganisation(), update.getExamDate(), update.getLinkUrl(), update.getNoticeUrl(),
                update.getDescription(), update.getStatus(), update.getPublishedAt(), update.getCreatedAt(),
                update.getUpdatedAt());
    }
}
