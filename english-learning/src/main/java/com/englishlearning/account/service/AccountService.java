package com.englishlearning.account.service;

import com.englishlearning.account.dto.request.AccountSubscriptionPlanUpdateRequest;
import com.englishlearning.account.dto.request.AccountUpdateRequest;
import com.englishlearning.account.dto.response.AccountResponse;
import com.englishlearning.account.entity.Account;
import com.englishlearning.common.enums.SubscriptionPlan;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.UUID;

public interface AccountService {
    Account createAccount(String googleId, String email, String name);
    AccountResponse getAccountById(UUID id);
    AccountResponse getAccountByEmail(String email);
    AccountResponse updateAccount(UUID uuid, AccountUpdateRequest request);
    Page<AccountResponse> getAllAccounts(Pageable pageable);
    void banAccount(UUID id);
    void unbanAccount(UUID id);
    void changeSubscriptionPlan(UUID uuid, AccountSubscriptionPlanUpdateRequest request);
}
