package com.jobnest.integration;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;

@IntegrationTest
@Transactional
class ExamUpdateApiTest {

    private static final String ADMIN = "/api/admin/updates";
    private static final String PUBLIC = "/api/updates";

    @Autowired
    private MockMvc mvc;

    @Test
    void adminManagesAnUpdateFromDraftToDelete() throws Exception {
        MockHttpSession session = login();
        String path = create(update("RESULT", "Clerk Result", false), session);
        String page = PUBLIC + "/clerk-result-test-office";
        mvc.perform(get(page)).andExpect(status().isNotFound());

        mvc.perform(write(patch(path + "/status"), "{\"status\": \"LIVE\"}", session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("LIVE"));
        mvc.perform(get(page)).andExpect(status().isOk())
                .andExpect(jsonPath("$.type").value("RESULT"))
                .andExpect(jsonPath("$.linkUrl").value("https://example.com/check"));

        mvc.perform(write(put(path), update("RESULT", "Clerk Final Result", false), session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.slug").value("clerk-result-test-office"))
                .andExpect(jsonPath("$.status").value("LIVE"));

        mvc.perform(write(patch(path + "/status"), "{\"status\": \"DRAFT\"}", session)).andExpect(status().isOk());
        mvc.perform(get(page)).andExpect(status().isNotFound());
        mvc.perform(write(delete(path), "", session)).andExpect(status().isNoContent());
        mvc.perform(get(path).session(session)).andExpect(status().isNotFound());
    }

    @Test
    void listsOnlyPublishedUpdatesOfTheChosenType() throws Exception {
        MockHttpSession session = login();
        create(update("RESULT", "Clerk Result", true), session);
        create(update("ADMIT_CARD", "Clerk Admit Card", true), session);
        create(update("ADMIT_CARD", "Hidden Admit Card", false), session);

        mvc.perform(get(PUBLIC).param("type", "ADMIT_CARD"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalItems").value(1))
                .andExpect(jsonPath("$.items[0].title").value("Clerk Admit Card"));
        mvc.perform(get(PUBLIC).param("q", "clerk res")).andExpect(jsonPath("$.totalItems").value(1));
        mvc.perform(get(PUBLIC).param("type", "WRONG")).andExpect(status().isBadRequest());
        mvc.perform(get(PUBLIC).param("size", "500")).andExpect(status().isBadRequest());
        mvc.perform(get(ADMIN).param("status", "DRAFT").session(session))
                .andExpect(jsonPath("$.totalItems").value(1))
                .andExpect(jsonPath("$.items[0].title").value("Hidden Admit Card"));
    }

    @Test
    void numbersRepeatedSlugs() throws Exception {
        MockHttpSession session = login();
        create(update("RESULT", "Clerk Result", true), session);
        create(update("RESULT", "Clerk Result", true), session);
        mvc.perform(get(PUBLIC + "/clerk-result-test-office-2")).andExpect(status().isOk());
    }

    @Test
    void explainsInvalidFields() throws Exception {
        String invalid = "{\"title\": \" \", \"organisation\": \"Test Office\", \"linkUrl\": \"javascript:alert(1)\"}";
        mvc.perform(write(post(ADMIN), invalid, login()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.type").value("Type is required"))
                .andExpect(jsonPath("$.errors.title").value("Title is required"))
                .andExpect(jsonPath("$.errors.linkUrl").exists());
    }

    @Test
    void onlyTheAdminCanWrite() throws Exception {
        String body = update("RESULT", "Clerk Result", true);
        mvc.perform(get(ADMIN)).andExpect(status().isUnauthorized());
        mvc.perform(write(post(ADMIN), body, new MockHttpSession())).andExpect(status().isUnauthorized());
        mvc.perform(post(ADMIN).contentType(MediaType.APPLICATION_JSON).content(body).header("X-Api-Key", "test-bot-key"))
                .andExpect(status().isForbidden());
    }

    private String create(String body, MockHttpSession session) throws Exception {
        String created = mvc.perform(write(post(ADMIN), body, session))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return ADMIN + "/" + JsonPath.<Integer>read(created, "$.id");
    }

    private MockHttpSession login() throws Exception {
        String body = "{\"username\": \"admin\", \"password\": \"test-password-123\"}";
        return (MockHttpSession) mvc.perform(write(post("/api/admin/session"), body, new MockHttpSession()))
                .andExpect(status().isOk())
                .andReturn().getRequest().getSession(false);
    }

    private static MockHttpServletRequestBuilder write(MockHttpServletRequestBuilder request, String body,
                                                       MockHttpSession session) {
        return request.contentType(MediaType.APPLICATION_JSON).content(body).session(session)
                .cookie(new Cookie("XSRF-TOKEN", "test-token")).header("X-XSRF-TOKEN", "test-token");
    }

    private static String update(String type, String title, boolean publish) {
        return """
                {"type": "%s", "title": "%s", "organisation": "Test Office", "examDate": "2027-01-10",
                 "linkUrl": "https://example.com/check", "description": "Details", "publish": %s}
                """.formatted(type, title, publish);
    }
}
