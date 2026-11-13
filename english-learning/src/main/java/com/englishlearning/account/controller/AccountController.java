package com.englishlearning.account.controller;

import com.englishlearning.account.dto.request.AccountSubscriptionPlanUpdateRequest;
import com.englishlearning.account.dto.request.AccountUpdateRequest;
import com.englishlearning.account.dto.response.AccountResponse;
import com.englishlearning.account.entity.Account;
import com.englishlearning.account.service.AccountService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("api/v1/accounts")
public class AccountController {

    private final AccountService accountService;

    public AccountController(AccountService accountService){
        this.accountService = accountService;
    }

    @GetMapping("/{id}")
    public AccountResponse getAccountById(@PathVariable UUID id){
        return accountService.getAccountById(id);
    }

    @GetMapping("/email/{email}")
    public AccountResponse getAccountByEmail(@PathVariable String email){
        return accountService.getAccountByEmail(email);
    }

    @PutMapping("/{id}")
    public  AccountResponse updateAccountById(@PathVariable UUID id,
                                              @RequestBody AccountUpdateRequest request){
        return accountService.updateAccount(id, request);
    }

    @GetMapping()
    public Page<AccountResponse> getAllAccounts(Pageable pageable){
        return accountService.getAllAccounts(pageable);
    }

    @PatchMapping("/{id}/ban")
    public ResponseEntity<Void> banAccount(@PathVariable UUID id){
        accountService.banAccount(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/unban")
    public ResponseEntity<Void> unbanAccount(@PathVariable UUID id){
        accountService.unbanAccount(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/subscription")
    public ResponseEntity<Void> changeSubscriptionPlan(@PathVariable UUID id, @RequestBody AccountSubscriptionPlanUpdateRequest request){
        accountService.changeSubscriptionPlan(id, request);
        return ResponseEntity.noContent().build();
    }
}
