package com.jobnest.config;

import com.jobnest.security.ApiKeyFilter;
import com.jobnest.security.ProblemWriter;
import jakarta.servlet.DispatcherType;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CsrfFilter;

@Configuration
public class SecurityConfig {

    public static final String ROLE_ADMIN = "ADMIN";
    public static final String ROLE_BOT = "BOT";

    @Bean
    @Order(1)
    SecurityFilterChain adminSecurity(HttpSecurity http, AppProperties properties, ProblemWriter problems,
                                      SecurityContextRepository contextRepository) throws Exception {
        return http
                .securityMatcher("/api/admin/**")
                .securityContext(context -> context.securityContextRepository(contextRepository))
                .csrf(csrf -> csrf
                        .spa()
                        .ignoringRequestMatchers(request -> request.getHeader(ApiKeyFilter.HEADER) != null))
                .addFilterBefore(new ApiKeyFilter(properties.bot(), problems), CsrfFilter.class)
                .authorizeHttpRequests(requests -> requests
                        .dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/admin/session").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/admin/session").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/admin/jobs").hasAnyRole(ROLE_ADMIN, ROLE_BOT)
                        .anyRequest().hasRole(ROLE_ADMIN))
                .exceptionHandling(errors -> errors
                        .authenticationEntryPoint((request, response, cause) ->
                                problems.write(response, HttpStatus.UNAUTHORIZED, "Please log in first."))
                        .accessDeniedHandler((request, response, cause) ->
                                problems.write(response, HttpStatus.FORBIDDEN, "You are not allowed to do this.")))
                .formLogin(AbstractHttpConfigurer::disable)
                .httpBasic(AbstractHttpConfigurer::disable)
                .logout(AbstractHttpConfigurer::disable)
                .requestCache(AbstractHttpConfigurer::disable)
                .build();
    }

    @Bean
    @Order(2)
    SecurityFilterChain publicSecurity(HttpSecurity http) throws Exception {
        return http
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(requests -> requests
                        .dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/jobs/**", "/api/updates/**", "/api/meta/**",
                                "/actuator/health", "/v3/api-docs/**", "/swagger-ui/**", "/swagger-ui.html").permitAll()
                        .anyRequest().denyAll())
                .formLogin(AbstractHttpConfigurer::disable)
                .httpBasic(AbstractHttpConfigurer::disable)
                .logout(AbstractHttpConfigurer::disable)
                .build();
    }

    @Bean
    SecurityContextRepository securityContextRepository() {
        return new HttpSessionSecurityContextRepository();
    }

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    AuthenticationManager authenticationManager(AppProperties properties, PasswordEncoder encoder) {
        var admin = User.withUsername(properties.admin().username())
                .password(encoder.encode(properties.admin().password()))
                .roles(ROLE_ADMIN)
                .build();
        var provider = new DaoAuthenticationProvider(new InMemoryUserDetailsManager(admin));
        provider.setPasswordEncoder(encoder);
        return new ProviderManager(provider);
    }
}
