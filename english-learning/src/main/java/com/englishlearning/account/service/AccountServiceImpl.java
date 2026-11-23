package com.englishlearning.account.service;

import com.englishlearning.account.dto.request.AccountSubscriptionPlanUpdateRequest;
import com.englishlearning.account.dto.request.AccountUpdateRequest;
import com.englishlearning.account.dto.response.AccountResponse;
import com.englishlearning.account.entity.Account;
import com.englishlearning.account.mapper.AccountMapper;
import com.englishlearning.account.repository.AccountRepository;
import com.englishlearning.common.enums.AccountStatus;
import com.englishlearning.common.enums.Role;
import com.englishlearning.common.enums.SubscriptionPlan;
import com.englishlearning.common.exception.BadRequestException;
import com.englishlearning.common.exception.ResourceNotFoundException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
@Transactional
// Quản lý transaction cho các thao tác database
@EnableMethodSecurity
// Quản lý quyền truy cập các method
public class AccountServiceImpl implements AccountService{

    private AccountRepository accountRepository;
    private AccountMapper accountMapper;

    public AccountServiceImpl(AccountRepository accountRepository, AccountMapper accountMapper){
        this.accountRepository = accountRepository;
        this.accountMapper = accountMapper;
    }

    @Override
    public Account createAccount(String googleId, String email, String name){
        Account account = new Account();
        account.setSubscriptionPlan(SubscriptionPlan.FREE);
        account.setStatus(AccountStatus.ACTIVE);
        account.setName(name);
        account.setCreatedAt(LocalDateTime.now());
        account.setEmail(email);
        account.setGoogleId(googleId);
        account.setRole(Role.USER);
        accountRepository.save(account);
        return account;
    }

    @Override
    @Transactional(readOnly = true)
    //Đánh dấu phương thức chỉ đọc dữ liệu
    public AccountResponse getAccountById(UUID id){
        Account account =   accountRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Account with this id is not existed: " + id));
        return accountMapper.toResponse(account);
    }

    @Override
    @Transactional(readOnly = true)
    public AccountResponse getAccountByEmail(String email){
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Account with this email is not existed: " + email));
        return accountMapper.toResponse(account);
    }

    @Override
    public AccountResponse updateAccount(UUID uuid, AccountUpdateRequest request){
        Account account = accountRepository.findById(uuid)
                .orElseThrow(() -> new ResourceNotFoundException("Account with this id is not existed: " + uuid));
        return accountMapper.toResponse(accountMapper.updateEntity(account, request));
    }

    @Override
    @Transactional(readOnly = true)
    public Page<AccountResponse> getAllAccounts(Pageable pageable){
        return accountRepository.findAll(pageable).map(accountMapper::toResponse);
    }

    @Override
    public void banAccount(UUID id){
        Account account = accountRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Account with this id is not existed: " + id));
        if (account.getRole() == Role.ADMIN){
            throw new BadRequestException("Cannot ban admin account");
        } else account.setStatus(AccountStatus.BANNED);
    }

    @Override
    public void unbanAccount(UUID id){
        Account account = accountRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Account with this id is not existed: " + id));
        account.setStatus(AccountStatus.ACTIVE);
    }

    @Override
    public void changeSubscriptionPlan(UUID uuid, AccountSubscriptionPlanUpdateRequest request){
        Account account = accountRepository.findById(uuid)
                .orElseThrow(() -> new ResourceNotFoundException("Account with this id is not existed: " + uuid));
        account.setSubscriptionPlan(request.getSubscriptionPlan());
        account.setSubscriptionExpiresAt(request.getSubscriptionExpiresAt());
    }
}
