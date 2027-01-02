package com.jobnest.service;

import com.jobnest.repository.JobRepository;
import java.text.Normalizer;
import java.util.Locale;
import java.util.function.Predicate;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class SlugService {

    static final int MAX_LENGTH = 140;
    private static final String FALLBACK = "job";

    private final JobRepository jobs;

    public String createSlug(String title, String organisation) {
        return createSlug(title, organisation, jobs::existsBySlug);
    }

    public String createSlug(String title, String organisation, Predicate<String> isTaken) {
        String base = toSlug(title);
        String organisationSlug = toSlug(organisation);
        if (!("-" + base + "-").contains("-" + organisationSlug + "-")) {
            base = base + "-" + organisationSlug;
        }
        base = shorten(base.replaceAll("^-+|-+$", ""));
        if (base.isEmpty()) {
            base = FALLBACK;
        }
        String slug = base;
        for (int number = 2; isTaken.test(slug); number++) {
            slug = base + "-" + number;
        }
        return slug;
    }

    private String toSlug(String text) {
        return Normalizer.normalize(text, Normalizer.Form.NFKD)
                .toLowerCase(Locale.ROOT)
                .replace("&", " and ")
                .replaceAll("\\p{M}+", "")
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-+|-+$", "");
    }

    private String shorten(String slug) {
        if (slug.length() <= MAX_LENGTH) {
            return slug;
        }
        int lastWordEnd = slug.lastIndexOf('-', MAX_LENGTH);
        return slug.substring(0, lastWordEnd > 0 ? lastWordEnd : MAX_LENGTH);
    }
}
