package com.jobnest.security;

import com.jobnest.config.AppProperties;
import com.jobnest.config.SecurityConfig;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

public class ApiKeyFilter extends OncePerRequestFilter {

    public static final String HEADER = "X-Api-Key";

    private final AppProperties.Bot bot;
    private final ProblemWriter problems;

    public ApiKeyFilter(AppProperties.Bot bot, ProblemWriter problems) {
        this.bot = bot;
        this.problems = problems;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String key = request.getHeader(HEADER);
        if (key == null) {
            chain.doFilter(request, response);
            return;
        }
        if (!bot.enabled() || !sameKey(key)) {
            problems.write(response, HttpStatus.UNAUTHORIZED, "The API key is not valid.");
            return;
        }
        var context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(UsernamePasswordAuthenticationToken.authenticated(
                "bot", null, AuthorityUtils.createAuthorityList("ROLE_" + SecurityConfig.ROLE_BOT)));
        SecurityContextHolder.setContext(context);
        chain.doFilter(request, response);
    }

    private boolean sameKey(String key) {
        return MessageDigest.isEqual(
                key.getBytes(StandardCharsets.UTF_8), bot.apiKey().getBytes(StandardCharsets.UTF_8));
    }
}
