package com.jobnest.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

import com.jobnest.repository.JobRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class SlugServiceTest {

    @Mock
    private JobRepository jobs;

    @InjectMocks
    private SlugService slugs;

    @Test
    void joinsTitleAndOrganisation() {
        assertThat(slugs.createSlug("Clerk (Group C) & Typist", "State Bank of India"))
                .isEqualTo("clerk-group-c-and-typist-state-bank-of-india");
    }

    @Test
    void doesNotRepeatTheOrganisation() {
        assertThat(slugs.createSlug("UPSC Civil Services 2026", "UPSC")).isEqualTo("upsc-civil-services-2026");
    }

    @Test
    void addsANumberWhenTaken() {
        when(jobs.existsBySlug("clerk-sbi")).thenReturn(true);
        when(jobs.existsBySlug("clerk-sbi-2")).thenReturn(true);
        assertThat(slugs.createSlug("Clerk", "SBI")).isEqualTo("clerk-sbi-3");
    }

    @Test
    void usesAFallbackForHindiOnlyText() {
        assertThat(slugs.createSlug("शिक्षक", "बिहार")).isEqualTo("job");
    }

    @Test
    void keepsTheOrganisationWhenOnlyTheTitleIsHindi() {
        assertThat(slugs.createSlug("शिक्षक", "Bihar Board")).isEqualTo("bihar-board");
    }

    @Test
    void cutsLongSlugsAtAWord() {
        String slug = slugs.createSlug("assistant ".repeat(20), "SBI");
        assertThat(slug).hasSizeLessThanOrEqualTo(SlugService.MAX_LENGTH).endsWith("assistant");
    }
}
