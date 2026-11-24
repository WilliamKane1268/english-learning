package com.englishlearning.security.oauth2;

import com.englishlearning.account.entity.Account;
import com.englishlearning.account.repository.AccountRepository;
import com.englishlearning.account.service.AccountService;
import com.englishlearning.common.enums.AccountStatus;
import com.englishlearning.security.jwt.JwtService;
import com.englishlearning.security.jwt.RefreshTokenService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;

@Component
public class OAuth2AuthenticationSuccessHandler
        implements AuthenticationSuccessHandler {

    private final AccountRepository accountRepository;
    private final AccountService accountService;
    private final UserDetailsService userDetailsService;
    private final JwtService jwtService;
    private final RefreshTokenService refreshTokenService;

    @Value("${app.frontend-url:http://localhost:5173}")
    private String frontendUrl;

    public OAuth2AuthenticationSuccessHandler(
            AccountRepository accountRepository,
            AccountService accountService,
            UserDetailsService userDetailsService,
            JwtService jwtService,
            RefreshTokenService refreshTokenService
    ) {
        this.accountRepository = accountRepository;
        this.accountService = accountService;
        this.userDetailsService = userDetailsService;
        this.jwtService = jwtService;
        this.refreshTokenService = refreshTokenService;
    }

    @Override
    public void onAuthenticationSuccess(
            HttpServletRequest request,
            HttpServletResponse response,
            Authentication authentication
    ) throws IOException, ServletException {

        OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();

        String googleId = oAuth2User.getAttribute("sub");
        String email = oAuth2User.getAttribute("email");
        String name = oAuth2User.getAttribute("name");

        Account account = accountRepository.findByEmail(email)
                .orElseGet(() ->
                        accountService.createAccount(googleId, email, name)
                );

        if (account.getStatus() != AccountStatus.ACTIVE) {
            response.sendError(
                    HttpServletResponse.SC_FORBIDDEN,
                    "Account is banned"
            );
            return;
        }

        UserDetails userDetails =
                userDetailsService.loadUserByUsername(account.getEmail());

        String accessToken = jwtService.generateToken(userDetails);

        String refreshToken =
                refreshTokenService.createRefreshToken(account);

        String redirectUrl = UriComponentsBuilder
                .fromUriString(frontendUrl + "/oauth2/callback")
                .queryParam("accessToken", accessToken)
                .queryParam("refreshToken", refreshToken)
                .build()
                .encode()
                .toUriString();

        response.sendRedirect(redirectUrl);
    }
}
