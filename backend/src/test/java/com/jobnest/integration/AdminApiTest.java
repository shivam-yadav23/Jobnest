package com.jobnest.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.cookie;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.transaction.annotation.Transactional;

@IntegrationTest
@Transactional
class AdminApiTest {

    private static final String JOBS = "/api/admin/jobs";
    private static final String SESSION = "/api/admin/session";
    private static final String BOT_KEY = "test-bot-key";

    @Autowired
    private MockMvc mvc;

    @Test
    void adminManagesAJobFromDraftToDelete() throws Exception {
        MockHttpSession session = login();
        String created = mvc.perform(json(post(JOBS), job("Junior Tester", null)).session(session).with(csrf()))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("DRAFT"))
                .andExpect(jsonPath("$.slug").value("junior-tester-test-office"))
                .andReturn().getResponse().getContentAsString();
        String path = JOBS + "/" + JsonPath.<Integer>read(created, "$.id");
        String page = "/api/jobs/junior-tester-test-office";
        mvc.perform(get(page)).andExpect(status().isNotFound());

        changeStatus(path, "LIVE", session).andExpect(status().isOk());
        mvc.perform(get(page)).andExpect(status().isOk());

        mvc.perform(json(put(path), job("Senior Tester", null)).session(session).with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Senior Tester"))
                .andExpect(jsonPath("$.slug").value("junior-tester-test-office"))
                .andExpect(jsonPath("$.status").value("LIVE"));
        mvc.perform(get("/api/jobs").param("q", "senior tester")).andExpect(jsonPath("$.totalItems").value(1));

        changeStatus(path, "EXPIRED", session).andExpect(jsonPath("$.status").value("EXPIRED"));
        mvc.perform(delete(path).session(session).with(csrf())).andExpect(status().isNoContent());
        mvc.perform(get(path).session(session)).andExpect(status().isNotFound());
    }

    @Test
    void listsJobsOfOneStatus() throws Exception {
        mvc.perform(get(JOBS).param("status", "EXPIRED").session(login()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalItems").value(2))
                .andExpect(jsonPath("$.items[*].status", everyItem(is("EXPIRED"))));
    }

    @Test
    void explainsInvalidFields() throws Exception {
        String invalid = """
                {"title": " ", "organisation": "Test Office", "sector": "GOVT", "category": "ssc",
                 "qualifications": [], "state": "delhi", "ageMin": 30, "ageMax": 20,
                 "applyUrl": "javascript:alert(1)", "description": "Details"}
                """;
        mvc.perform(json(post(JOBS), invalid).session(login()).with(csrf()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.title").value("Title is required"))
                .andExpect(jsonPath("$.errors.qualifications").exists())
                .andExpect(jsonPath("$.errors.applyUrl").exists())
                .andExpect(jsonPath("$.errors.ageRangeValid").exists());
    }

    @Test
    void visitorsAreTurnedAway() throws Exception {
        mvc.perform(get(JOBS)).andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.detail").value("Please log in first."));
        mvc.perform(json(post(JOBS), job("X", null)).with(csrf())).andExpect(status().isUnauthorized());
        mvc.perform(get(SESSION)).andExpect(status().isOk())
                .andExpect(jsonPath("$.loggedIn").value(false))
                .andExpect(cookie().exists("XSRF-TOKEN"));
    }

    @Test
    void writesNeedACsrfToken() throws Exception {
        mvc.perform(json(post(JOBS), job("X", null)).session(login())).andExpect(status().isForbidden());
    }

    @Test
    void theCookieFromTheSessionCheckAllowsLogin() throws Exception {
        Cookie token = mvc.perform(get(SESSION)).andReturn().getResponse().getCookie("XSRF-TOKEN");
        assertThat(token).isNotNull();
        String body = "{\"username\": \"admin\", \"password\": \"test-password-123\"}";
        mvc.perform(json(post(SESSION), body).cookie(token).header("X-XSRF-TOKEN", token.getValue()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.loggedIn").value(true));
        mvc.perform(json(post(SESSION), body).cookie(token).header("X-XSRF-TOKEN", "wrong"))
                .andExpect(status().isForbidden());
    }

    @Test
    void logoutEndsTheSession() throws Exception {
        MockHttpSession session = login();
        mvc.perform(delete(SESSION).session(session).with(csrf())).andExpect(status().isNoContent());
        assertThat(session.isInvalid()).isTrue();
    }

    @Test
    void repeatedWrongPasswordsAreBlocked() throws Exception {
        for (int i = 0; i < 5; i++) {
            loginFrom("203.0.113.9", "wrong").andExpect(status().isUnauthorized())
                    .andExpect(jsonPath("$.detail").value("Wrong username or password."));
        }
        loginFrom("203.0.113.9", "test-password-123").andExpect(status().isTooManyRequests());
        loginFrom("203.0.113.10", "test-password-123").andExpect(status().isOk());
    }

    @Test
    void botCreatesDraftsOnlyOnce() throws Exception {
        String notice = job("Bot Job", "notice-42").replace("\"publish\": false", "\"publish\": true");
        String first = mvc.perform(json(post(JOBS), notice).header("X-Api-Key", BOT_KEY))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("DRAFT"))
                .andReturn().getResponse().getContentAsString();
        mvc.perform(json(post(JOBS), notice).header("X-Api-Key", BOT_KEY))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(JsonPath.<Integer>read(first, "$.id")));
    }

    @Test
    void botCanDoNothingElse() throws Exception {
        mvc.perform(get(JOBS).header("X-Api-Key", BOT_KEY)).andExpect(status().isForbidden());
        mvc.perform(delete(JOBS + "/1").header("X-Api-Key", BOT_KEY)).andExpect(status().isForbidden());
        mvc.perform(json(patch(JOBS + "/1/status"), "{\"status\": \"LIVE\"}").header("X-Api-Key", BOT_KEY))
                .andExpect(status().isForbidden());
    }

    @Test
    void aWrongApiKeyIsRejectedEvenWithAnAdminSession() throws Exception {
        mvc.perform(json(post(JOBS), job("X", null)).header("X-Api-Key", "nope").session(login()))
                .andExpect(status().isUnauthorized());
    }

    private MockHttpSession login() throws Exception {
        return (MockHttpSession) loginFrom("127.0.0.1", "test-password-123")
                .andExpect(status().isOk())
                .andReturn().getRequest().getSession(false);
    }

    private ResultActions loginFrom(String address, String password) throws Exception {
        String body = "{\"username\": \"admin\", \"password\": \"" + password + "\"}";
        return mvc.perform(json(post(SESSION), body).with(csrf()).with(request -> {
            request.setRemoteAddr(address);
            return request;
        }));
    }

    private ResultActions changeStatus(String path, String status, MockHttpSession session) throws Exception {
        return mvc.perform(json(patch(path + "/status"), "{\"status\": \"" + status + "\"}")
                .session(session).with(csrf()));
    }

    private static RequestPostProcessor csrf() {
        return request -> {
            request.setCookies(new Cookie("XSRF-TOKEN", "test-token"));
            request.addHeader("X-XSRF-TOKEN", "test-token");
            return request;
        };
    }

    private static MockHttpServletRequestBuilder json(MockHttpServletRequestBuilder request, String body) {
        return request.contentType(MediaType.APPLICATION_JSON).content(body);
    }

    private static String job(String title, String externalRef) {
        return """
                {"title": "%s", "organisation": "Test Office", "sector": "GOVT", "category": "ssc",
                 "qualifications": ["graduate"], "state": "delhi", "vacancies": 5, "ageMin": 18, "ageMax": 30,
                 "applyUrl": "https://example.com/apply", "description": "Details", "externalRef": %s,
                 "publish": false}
                """.formatted(title, externalRef == null ? "null" : "\"" + externalRef + "\"");
    }
}
