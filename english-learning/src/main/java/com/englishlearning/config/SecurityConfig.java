package com.englishlearning.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfigurationSource;

import java.util.Set;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final CorsConfigurationSource corsConfigurationSource;

    public SecurityConfig(CorsConfigurationSource corsConfigurationSource) {
        this.corsConfigurationSource = corsConfigurationSource;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .cors(cors ->  cors.configurationSource(
                        corsConfigurationSource
                ))
                .csrf(csrf -> csrf.disable())
                // Authorization
                .authorizeHttpRequests(auth -> auth
                        // Public endpoints
                        .requestMatchers("/api/v1/auth/**").permitAll()
                        // Admin only
                        .requestMatchers("/api/v1/admin/**").hasRole("ADMIN")
                        // Account management
                        .requestMatchers(
                                HttpMethod.GET, "/api/v1/accounts"
                        ).hasRole("ADMIN")

                        .requestMatchers(
                                HttpMethod.PATCH, "/api/v1/accounts/**"
                        ).hasRole("ADMIN")
                        .requestMatchers(
                                "/api/v1/accounts/**"
                        ).authenticated()
                        // All write operations require ADMIN
                        .requestMatchers(request ->
                                request.getRequestURI().startsWith("/api/v1/")
                                        && Set.of("POST", "PUT", "PATCH", "DELETE")
                                        .contains(request.getMethod())
                        ).hasRole("ADMIN")
                        // All other GET requests require authentication
                        .requestMatchers(
                                HttpMethod.GET, "/api/v1/**"
                        ).authenticated()
                        // Default
                        .anyRequest().authenticated()
                )

                // H2 Console
                .headers(headers -> headers
                        .frameOptions(frame -> frame.sameOrigin())
                );

        return http.build();
    }
}