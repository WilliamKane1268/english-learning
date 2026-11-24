package com.englishlearning.security.jwt;

import com.englishlearning.account.entity.Account;
import com.englishlearning.account.entity.RefreshToken;

import java.util.UUID;

public interface RefreshTokenService {

    String createRefreshToken(Account account);

    RefreshToken verifyRefreshToken(String token);

    void revokeRefreshToken(String token);

    void revokeAllRefreshTokens(UUID accountId);
}
