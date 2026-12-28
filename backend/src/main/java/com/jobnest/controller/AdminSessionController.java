package com.jobnest.controller;

import com.jobnest.dto.LoginRequest;
import com.jobnest.dto.SessionInfo;
import com.jobnest.security.LoginAttemptLimiter;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import java.security.Principal;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/session")
@RequiredArgsConstructor
@Tag(name = "Admin session")
public class AdminSessionController {

    private final AuthenticationManager authenticationManager;
    private final SecurityContextRepository contextRepository;
    private final LoginAttemptLimiter attemptLimiter;

    @GetMapping
    @Operation(summary = "Check whether the admin is logged in. Also sets the CSRF cookie.")
    SessionInfo current(Principal principal) {
        return new SessionInfo(principal != null, principal == null ? null : principal.getName());
    }

    @PostMapping
    @Operation(summary = "Log in")
    SessionInfo login(@Valid @RequestBody LoginRequest login, HttpServletRequest request,
                      HttpServletResponse response) {
        String client = request.getRemoteAddr();
        attemptLimiter.checkAllowed(client);
        Authentication authentication = authenticate(login, client);
        attemptLimiter.recordSuccess(client);

        request.getSession();
        request.changeSessionId();
        var context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);
        contextRepository.saveContext(context, request, response);
        return new SessionInfo(true, authentication.getName());
    }

    @DeleteMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Log out")
    void logout(HttpServletRequest request) {
        var session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        SecurityContextHolder.clearContext();
    }

    private Authentication authenticate(LoginRequest login, String client) {
        try {
            return authenticationManager.authenticate(
                    UsernamePasswordAuthenticationToken.unauthenticated(login.username(), login.password()));
        } catch (AuthenticationException exception) {
            attemptLimiter.recordFailure(client);
            throw exception;
        }
    }
}
