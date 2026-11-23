package com.englishlearning.security.oauth2;

import com.englishlearning.account.entity.Account;
import com.englishlearning.common.enums.Role;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.core.user.OAuth2User;

import java.util.Collection;
import java.util.List;
import java.util.Map;

public class CustomOAuth2User implements OAuth2User {
    private final Account account;
    private final Map<String, Object> attributes;

    public CustomOAuth2User(Account account,  Map<String, Object> attributes){
        this.account = account;
        this.attributes = attributes;
    }

    @Override
    public Map<String, Object> getAttributes(){
        return this.attributes;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities(){
        return List.of(new SimpleGrantedAuthority("ROLE_" + account.getRole().name()));
    }

    @Override
    public String getName(){
        return account.getEmail();
    }

    public Account getAccount(){
        return this.account;
    }
}
