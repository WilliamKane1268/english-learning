package com.englishlearning.account.controller;

import com.englishlearning.account.dto.request.AccountSubscriptionPlanUpdateRequest;
import com.englishlearning.account.dto.request.AccountUpdateRequest;
import com.englishlearning.account.dto.response.AccountResponse;
import com.englishlearning.account.entity.Account;
import com.englishlearning.account.service.AccountService;
import jakarta.validation.Valid;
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

    public AccountController(AccountService accountService) {
        this.accountService = accountService;
    }

    @GetMapping("/{id}")
    public ResponseEntity<AccountResponse> getAccountById(@PathVariable UUID id) {
        return ResponseEntity.ok(accountService.getAccountById(id));
    }

    @GetMapping("/email/{email}")
    public ResponseEntity<AccountResponse> getAccountByEmail(@PathVariable String email) {
        return ResponseEntity.ok(accountService.getAccountByEmail(email));
    }

    @PutMapping("/{id}")
    public ResponseEntity<AccountResponse> updateAccountById(
            @PathVariable UUID id,
            @Valid @RequestBody AccountUpdateRequest request) {
        return ResponseEntity.ok(accountService.updateAccount(id, request));
    }

    @GetMapping
    public ResponseEntity<Page<AccountResponse>> getAllAccounts(Pageable pageable) {
        return ResponseEntity.ok(accountService.getAllAccounts(pageable));
    }

    @PatchMapping("/ban/{id}")
    public ResponseEntity<Void>  banAccount(@PathVariable UUID id) {
        accountService.banAccount(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/unban/{id}")
    public ResponseEntity<Void>  unBanAccount(@PathVariable UUID id) {
        accountService.unbanAccount(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/subscription/{id}")
    public ResponseEntity<Void>  subscribeToAccount(@PathVariable UUID id, @RequestBody AccountSubscriptionPlanUpdateRequest request) {
        accountService.changeSubscriptionPlan(id, request);
        return ResponseEntity.noContent().build();
    }



}
