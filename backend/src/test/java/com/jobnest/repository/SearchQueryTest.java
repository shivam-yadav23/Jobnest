package com.jobnest.repository;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class SearchQueryTest {

    @Test
    void turnsWordsIntoPrefixes() {
        assertThat(JobSpecifications.toSearchQuery("  SBI   Clerk ")).isEqualTo("sbi:* & clerk:*");
    }

    @Test
    void dropsSearchOperators() {
        assertThat(JobSpecifications.toSearchQuery("tgt/pgt | !x:* & 'a'")).isEqualTo("tgt:* & pgt:* & x:* & a:*");
    }

    @Test
    void ignoresEmptyInput() {
        assertThat(JobSpecifications.toSearchQuery(null)).isEmpty();
        assertThat(JobSpecifications.toSearchQuery("&&&")).isEmpty();
    }
}
