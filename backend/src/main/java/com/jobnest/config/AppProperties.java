package com.jobnest.config;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties("jobnest")
public record AppProperties(@NotNull @Valid Admin admin, @NotNull @Valid Bot bot) {

    public record Admin(
            @NotBlank(message = "ADMIN_USERNAME must be set") String username,
            @Size(min = 12, max = 72, message = "ADMIN_PASSWORD must be 12 to 72 characters long") @NotNull String password) {

        @Override
        public String toString() {
            return "Admin[username=" + username + "]";
        }
    }

    public record Bot(String apiKey) {

        public boolean enabled() {
            return apiKey != null && !apiKey.isBlank();
        }

        @Override
        public String toString() {
            return "Bot[enabled=" + enabled() + "]";
        }
    }
}
