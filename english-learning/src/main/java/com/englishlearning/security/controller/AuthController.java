package com.englishlearning.security.controller;

import com.englishlearning.account.entity.RefreshToken;
import com.englishlearning.security.jwt.JwtService;
import com.englishlearning.security.jwt.RefreshTokenService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final JwtService jwtService;
    private final RefreshTokenService refreshTokenService;
    private final UserDetailsService userDetailsService;

    public AuthController(
            JwtService jwtService,
            RefreshTokenService refreshTokenService,
            UserDetailsService userDetailsService
    ) {
        this.jwtService = jwtService;
        this.refreshTokenService = refreshTokenService;
        this.userDetailsService = userDetailsService;
    }

    @PostMapping("/refresh")
    public ResponseEntity<?> refreshToken(
            @RequestBody Map<String, String> request
    ) {
        String token = request.get("refreshToken");

        RefreshToken refreshToken =
                refreshTokenService.verifyRefreshToken(token);

        String email = refreshToken.getAccount().getEmail();

        UserDetails userDetails =
                userDetailsService.loadUserByUsername(email);

        String accessToken = jwtService.generateToken(userDetails);

        return ResponseEntity.ok(Map.of(
                "accessToken", accessToken,
                "tokenType", "Bearer"
        ));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(
            @RequestBody Map<String, String> request
    ) {
        refreshTokenService.revokeRefreshToken(
                request.get("refreshToken")
        );

        return ResponseEntity.noContent().build();
    }
}
