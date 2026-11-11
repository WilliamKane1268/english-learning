package com.englishlearning.account.service;

import com.englishlearning.account.dto.request.AccountUpdateRequest;
import com.englishlearning.account.entity.Account;
import com.englishlearning.common.enums.SubscriptionPlan;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.UUID;

public interface AccountService {
    Account getAccountById(UUID id);
    Account getAccountByEmail(String email);
    void updateAccount(UUID uuid, AccountUpdateRequest request);
    Page<Account> getAllAccounts(Pageable pageable);
    void banAccount(UUID id);
    void unbanAccount(UUID id);
    void changeSubscriptionPlan(UUID uuid, SubscriptionPlan plan);
}
