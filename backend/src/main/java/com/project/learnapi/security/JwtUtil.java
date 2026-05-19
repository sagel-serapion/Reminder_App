package com.project.learnapi.security;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;
import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

@Component
@RequiredArgsConstructor
public class JwtUtil {

    private static SecretKey SIGNING_KEY;

    @Value("${jwt.secretKey}")
    public void setSecretKey(String secretKey) {
        JwtUtil.SIGNING_KEY = Keys.hmacShaKeyFor(secretKey.getBytes(StandardCharsets.UTF_8));
    }


    public String generateToken(String username,String role){
        return Jwts.builder()
                .subject(username)
                .claim("role", role)      // ← embed role
                .claim("email", username)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis()+ 1000 * 60 * 60 * 10))
                .signWith(SIGNING_KEY)
                .compact();

    }



    public String extractUsername(String token) {
        return Jwts.parser()
                .verifyWith(SIGNING_KEY)      // Modern replacement for setSigningKey
                .build()
                .parseSignedClaims(token)
                .getPayload()
                .getSubject();
    }

    public boolean validateToken(String token ,String extractedUsername , UserDetails userDetails){

        return (extractedUsername.equals(userDetails.getUsername()) && !isTokenExpired(token));

    }

    public boolean isTokenExpired(String token){
        return Jwts.parser()
                .verifyWith(SIGNING_KEY)
                .build()
                .parseSignedClaims(token)
                .getPayload()
                .getExpiration()
                .before(new Date());
    }





}
