package com.englishlearning.account.repository;

import com.englishlearning.account.entity.Account;
import com.englishlearning.common.enums.AccessLevel;
import com.englishlearning.common.enums.AccountStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface AccountRepository extends JpaRepository<Account, UUID> {
    Optional<Account> findByEmail(String email);
    Optional<Account> findByGoogleId(String googleId);
    boolean existsByEmail(String email);
    AccountStatus findStatusByUuid(UUID uuid);
    AccessLevel findAccessLevelByUuid(UUID uuid);
}
