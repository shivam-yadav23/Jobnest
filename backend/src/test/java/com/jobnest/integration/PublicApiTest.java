package com.jobnest.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsInAnyOrder;
import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import com.jobnest.service.JobExpiryService;
import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

@IntegrationTest
@Transactional
class PublicApiTest {

    private static final String TODAY = "(now() at time zone 'Asia/Kolkata')::date";
    private static final String VISIBLE =
            "status = 'LIVE' and (last_date is null or last_date >= " + TODAY + ")";

    @Autowired
    private MockMvc mvc;

    @Autowired
    private JdbcTemplate jdbc;

    @Autowired
    private JobExpiryService expiryService;

    @Test
    void seedsSixtyJobsAndShowsOnlyLiveOnes() throws Exception {
        assertThat(count("true")).isEqualTo(60);
        search("").andExpect(jsonPath("$.totalItems").value(count(VISIBLE)))
                .andExpect(jsonPath("$.items", hasSize(20)))
                .andExpect(jsonPath("$.items[*].status", everyItem(is("LIVE"))));
    }

    @ParameterizedTest
    @CsvSource(delimiter = '|', quoteCharacter = '"', value = {
            "sector=PRIVATE                    | sector = 'PRIVATE'",
            "category=banking                  | category_code = 'banking'",
            "category=banking,ssc              | category_code in ('banking', 'ssc')",
            "state=bihar                       | state_code = 'bihar'",
            "qualification=iti                 | id in (select job_id from job_qualification where qualification_code = 'iti')",
            "qualification=10th,iti            | id in (select job_id from job_qualification where qualification_code in ('10th', 'iti'))",
            "organisation=Indian Railways      | organisation = 'Indian Railways'",
            "closing=7d                        | last_date <= (now() at time zone 'Asia/Kolkata')::date + 7",
            "closing=month                     | date_trunc('month', last_date) = date_trunc('month', now() at time zone 'Asia/Kolkata')",
            "minVacancies=1000                 | vacancies >= 1000",
            "minVacancies=100&maxVacancies=500 | vacancies between 100 and 500",
            "age=35                            | coalesce(age_min, 0) <= 35 and coalesce(age_max, 200) >= 35",
            "category=railway&qualification=iti&age=20 | category_code = 'railway' and age_min <= 20 and age_max >= 20 and id in (select job_id from job_qualification where qualification_code = 'iti')"
    })
    void filtersMatchTheDatabase(String parameters, String condition) throws Exception {
        long expected = count(VISIBLE + " and " + condition);
        assertThat(expected).isPositive();
        search(parameters + "&size=50").andExpect(jsonPath("$.totalItems").value(expected));
    }

    @ParameterizedTest
    @CsvSource({
            "it officer, Specialist Officer (IT Officer)",
            "eng, Assistant Engineer (Civil)",
            "pgt, TGT/PGT Teacher",
            "PATWARI rajasthan, Village Revenue Officer (Patwari)",
            "react, Frontend Developer (React)"
    })
    void searchFindsWordsAndPartialWords(String text, String expectedTitle) throws Exception {
        mvc.perform(get("/api/jobs").param("q", text).param("size", "50"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[*].title", hasItem(expectedTitle)));
    }

    @Test
    void searchNeedsEveryWordAndToleratesOddInput() throws Exception {
        search("q=clerk zzzz").andExpect(jsonPath("$.totalItems").value(0)).andExpect(jsonPath("$.items", hasSize(0)));
        mvc.perform(get("/api/jobs").param("q", "clerk') | !(x:*")).andExpect(status().isOk());
    }

    @Test
    void sortsInTheRequestedOrder() throws Exception {
        List<String> newest = values("sort=newest&size=50", "$.items[*].publishedAt");
        assertThat(newest).isSortedAccordingTo(Comparator.comparing((String text) -> Instant.parse(text)).reversed());

        List<String> dates = values("sort=lastDate&size=50", "$.items[*].lastDate");
        assertThat(dates.stream().filter(Objects::nonNull)).isSorted();
        List<String> lastPage = values("sort=lastDate&size=50&page=2", "$.items[*].lastDate");
        assertThat(lastPage).endsWith((String) null);

        List<Integer> vacancies = values("sort=vacancies&size=50", "$.items[*].vacancies");
        assertThat(vacancies).isSortedAccordingTo((a, b) -> b - a).startsWith(32400);
    }

    @Test
    void pagesDoNotOverlap() throws Exception {
        List<String> first = values("sort=lastDate&size=10&page=1", "$.items[*].slug");
        List<String> second = values("sort=lastDate&size=10&page=2", "$.items[*].slug");
        assertThat(first).hasSize(10).doesNotContainAnyElementsOf(second);
        search("page=500").andExpect(jsonPath("$.items", hasSize(0)));
    }

    @ParameterizedTest
    @ValueSource(strings = {"sector=OTHER", "sort=salary", "closing=2d", "page=0", "size=51", "age=abc"})
    void rejectsInvalidFilters(String parameters) throws Exception {
        mvc.perform(get("/api/jobs?" + parameters))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors." + parameters.substring(0, parameters.indexOf('='))).exists());
    }

    @Test
    void showsJobDetailWithFourRelatedJobs() throws Exception {
        String slug = "junior-associate-clerk-state-bank-of-india";
        mvc.perform(get("/api/jobs/" + slug))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.organisation").value("State Bank of India"))
                .andExpect(jsonPath("$.qualifications[*].code", containsInAnyOrder("graduate")))
                .andExpect(jsonPath("$.howToApply").isNotEmpty())
                .andExpect(jsonPath("$.externalRef").doesNotExist())
                .andExpect(jsonPath("$.relatedJobs", hasSize(4)))
                .andExpect(jsonPath("$.relatedJobs[*].slug", not(hasItem(slug))))
                .andExpect(jsonPath("$.relatedJobs[*].category.code", everyItem(is("banking"))))
                .andExpect(header().doesNotExist("Set-Cookie"));
    }

    @Test
    void hidesDraftsAndUnknownJobsButKeepsExpiredPages() throws Exception {
        mvc.perform(get("/api/jobs/junior-clerk-odisha-staff-selection-commission")).andExpect(status().isNotFound());
        mvc.perform(get("/api/jobs/nothing-here"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.detail").value("This job was not found."));
        mvc.perform(get("/api/jobs/deputy-manager-bank-of-baroda"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("EXPIRED"));
    }

    @Test
    void hidesAClosedJobEvenBeforeTheNightlyTaskRuns() throws Exception {
        long before = count(VISIBLE);
        String slug = "constable-general-duty-haryana-police";
        jdbc.update("update job set last_date = " + TODAY + " - 1 where slug = ?", slug);

        search("").andExpect(jsonPath("$.totalItems").value(before - 1));
        mvc.perform(get("/api/jobs/" + slug)).andExpect(jsonPath("$.status").value("EXPIRED"));

        assertThat(expiryService.expireClosedJobs()).isEqualTo(1);
        assertThat(count("status = 'EXPIRED' and slug = '" + slug + "'")).isEqualTo(1);
        assertThat(count("status = 'LIVE' and last_date = " + TODAY)).isPositive();
    }

    @Test
    void filterCountsMatchTheSearchResults() throws Exception {
        String body = mvc.perform(get("/api/meta/filters"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.categories", hasSize(11)))
                .andExpect(jsonPath("$.qualifications", hasSize(7)))
                .andExpect(jsonPath("$.states", hasSize(37)))
                .andExpect(jsonPath("$.states[0].code").value("all-india"))
                .andExpect(jsonPath("$.totalJobs").value(count(VISIBLE)))
                .andReturn().getResponse().getContentAsString();
        for (String group : List.of("categories:category", "qualifications:qualification", "states:state")) {
            String[] names = group.split(":");
            List<String> codes = JsonPath.read(body, "$." + names[0] + "[*].code");
            List<Integer> counts = JsonPath.read(body, "$." + names[0] + "[*].count");
            for (int i = 0; i < codes.size(); i++) {
                search(names[1] + "=" + codes.get(i)).andExpect(jsonPath("$.totalItems").value(counts.get(i)));
            }
        }
    }

    @Test
    void visitorsCannotWrite() throws Exception {
        mvc.perform(post("/api/jobs")).andExpect(status().isForbidden());
    }

    private ResultActions search(String parameters) throws Exception {
        return mvc.perform(get("/api/jobs?" + parameters)).andExpect(status().isOk());
    }

    private <T> List<T> values(String parameters, String path) throws Exception {
        return JsonPath.read(search(parameters).andReturn().getResponse().getContentAsString(), path);
    }

    private long count(String condition) {
        return Objects.requireNonNull(
                jdbc.queryForObject("select count(*) from job where " + condition, Long.class));
    }
}
