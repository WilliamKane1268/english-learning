package com.englishlearning.security.jwt;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import io.jsonwebtoken.JwtException;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.util.Date;

@Service
public class JwtService {

        @Value("${jwt.secret}")
        private String secret;

        @Value("${jwt.expiration}")
        private long jwtExpiration;

        private SecretKey getSigningKey() {
            return Keys.hmacShaKeyFor(
                    Decoders.BASE64.decode(secret)
            );
        }

        public String generateToken(UserDetails userDetails) {
            Date now = new Date();

            return Jwts.builder()
                    .subject(userDetails.getUsername())
                    .issuedAt(now)
                    .expiration(new Date(now.getTime() + jwtExpiration))
                    .signWith(getSigningKey())
                    .compact();
        }

        public String extractUsername(String token) {
            return extractClaims(token).getSubject();
        }

        public Date extractExpiration(String token) {
            return extractClaims(token).getExpiration();
        }

        public boolean isTokenValid(String token, UserDetails userDetails) {
            try {
                String username = extractUsername(token);

                return username.equals(userDetails.getUsername())
                        && extractExpiration(token).after(new Date());
            } catch (JwtException | IllegalArgumentException e) {
                return false;
            }
        }

        private Claims extractClaims(String token) {
            return Jwts.parser()
                    .verifyWith(getSigningKey())
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
        }
}
