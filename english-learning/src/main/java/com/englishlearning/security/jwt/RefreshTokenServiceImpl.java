package com.englishlearning.security.jwt;

import com.englishlearning.account.entity.Account;
import com.englishlearning.account.entity.RefreshToken;
import com.englishlearning.account.repository.AccountRepository;
import com.englishlearning.account.repository.RefreshTokenRepository;
import com.englishlearning.common.enums.AccountStatus;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class RefreshTokenServiceImpl implements RefreshTokenService {

    private final RefreshTokenRepository refreshTokenRepository;
    private final AccountRepository accountRepository;

    @Value("${refresh-token.expiration}")
    private long expiration;

    public RefreshTokenServiceImpl(
            RefreshTokenRepository refreshTokenRepository,
            AccountRepository accountRepository
    ) {
        this.refreshTokenRepository = refreshTokenRepository;
        this.accountRepository = accountRepository;
    }

    @Override
    @Transactional
    public String createRefreshToken(Account account) {

        String token = UUID.randomUUID() + "-" + UUID.randomUUID();

        RefreshToken refreshToken = new RefreshToken();
        refreshToken.setToken(token);
        refreshToken.setAccount(account);
        refreshToken.setCreatedAt(LocalDateTime.now());
        refreshToken.setExpiryDate(
                LocalDateTime.now().plusNanos(expiration * 1_000_000)
        );
        refreshToken.setRevoked(false);

        refreshTokenRepository.save(refreshToken);

        return token;
    }

    @Override
    @Transactional(readOnly = true)
    public RefreshToken verifyRefreshToken(String token) {

        RefreshToken refreshToken = refreshTokenRepository
                .findByToken(token)
                .orElseThrow(() ->
                        new IllegalArgumentException("Refresh token not found"));

        if (refreshToken.isRevoked()) {
            throw new IllegalArgumentException("Refresh token revoked");
        }

        if (refreshToken.getExpiryDate().isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("Refresh token expired");
        }

        if (refreshToken.getAccount().getStatus() != AccountStatus.ACTIVE) {
            throw new IllegalStateException("Account is not active");
        }

        return refreshToken;
    }

    @Override
    @Transactional
    public void revokeRefreshToken(String token) {

        if (token == null || token.isBlank()) {
            return;
        }

        refreshTokenRepository.findByToken(token).ifPresent(refreshToken -> {
            refreshToken.setRevoked(true);
            refreshTokenRepository.save(refreshToken);
        });
    }

    @Override
    @Transactional
    public void revokeAllRefreshTokens(UUID accountId) {

        List<RefreshToken> tokens =
                refreshTokenRepository.findAllByAccount_UuidAndRevokedFalse(accountId);

        tokens.forEach(token -> token.setRevoked(true));

        refreshTokenRepository.saveAll(tokens);
    }
}
