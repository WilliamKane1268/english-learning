package com.englishlearning.account.mapper;

import com.englishlearning.account.dto.request.AccountUpdateRequest;
import com.englishlearning.account.dto.response.AccountResponse;
import com.englishlearning.account.entity.Account;
import org.springframework.stereotype.Component;

@Component
public class AccountMapper {

    public AccountResponse toResponse(Account account){
        AccountResponse accountResponse = new AccountResponse();
        accountResponse.setAccountStatus(account.getStatus());
        accountResponse.setCreatedAt(account.getCreatedAt());
        accountResponse.setEmail(account.getEmail());
        accountResponse.setId(account.getUuid());
        accountResponse.setName(account.getName());
        accountResponse.setRole(account.getRole());
        accountResponse.setSubscriptionExpiresAt(account.getSubscriptionExpiresAt());
        accountResponse.setSubscriptionPlan(account.getSubscriptionPlan());
        return accountResponse;
    }

    public Account updateEntity(Account account, AccountUpdateRequest accountUpdateRequest){
        account.setName(accountUpdateRequest.getName());
        return account;
    }
}
