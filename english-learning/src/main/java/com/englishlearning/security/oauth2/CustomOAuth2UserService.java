package com.englishlearning.security.oauth2;

import com.englishlearning.account.entity.Account;
import com.englishlearning.account.repository.AccountRepository;
import com.englishlearning.account.service.AccountService;
import com.englishlearning.common.enums.AccountStatus;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.Optional;

@Service
@Transactional
public class CustomOAuth2UserService extends DefaultOAuth2UserService {

    private final AccountRepository accountRepository;
    private final AccountService accountService;

    public CustomOAuth2UserService(AccountRepository accountRepository, AccountService accountService) {
        this.accountRepository = accountRepository;
        this.accountService = accountService;
    }

    @Override
    public OAuth2User loadUser(OAuth2UserRequest userRequest) throws OAuth2AuthenticationException {
        OAuth2User oAuth2User = super.loadUser(userRequest);
        Map<String, Object> attributes = oAuth2User.getAttributes();
        String googleId = (String) attributes.get("sub");
        String email = (String) attributes.get("email");
        String name = (String) attributes.get("name");
        if (email == null || email.isBlank()) throw new OAuth2AuthenticationException(new OAuth2Error("invalid_user_info"), "Email not found");
        Optional<Account> existingByGoogleId = accountRepository.findByGoogleId(googleId);
        if (existingByGoogleId.isPresent() && !existingByGoogleId.get().getEmail().equalsIgnoreCase(email)) throw new OAuth2AuthenticationException(new OAuth2Error("Email has been linked with another account" + email));
        Optional<Account> optionalAccount = accountRepository.findByEmail(email);
        Account account;
        if (optionalAccount.isEmpty()){
            account = accountService.createAccount(googleId, email, name);
        }else{
            account = optionalAccount.get();
            if (account.getStatus().equals(AccountStatus.BANNED)) throw new OAuth2AuthenticationException(new OAuth2Error("Account is banned"));
        }
        return new CustomOAuth2User(account, attributes);
    }


}
