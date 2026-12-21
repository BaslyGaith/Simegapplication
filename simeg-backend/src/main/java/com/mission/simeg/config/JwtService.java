package com.mission.simeg.config;

import com.mission.simeg.Entites.Utilisateur;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import java.security.Key;
import java.util.Date;
import java.util.Map;
import java.util.function.Function;

@Service
public class JwtService {

    @Value("${jwt.secret}")
    private String SECRET_KEY;

    @Value("${jwt.expiration:36000000}")
    private long jwtExpiration;

    public String extractUsername(String token) {
        return extractClaim(token, Claims::getSubject);
    }

    // is Token valid
    public boolean isTokenValid(String token, UserDetails userDetails) {
        final String username = extractUsername(token);
        return (username.equals(userDetails.getUsername()) && !isTokenExpired(token));
    }

    // is Token expired or not expired
    private boolean isTokenExpired(String token) {
        return extractExpiration(token).before(new Date());
    }

    // extract expiration date from token string
    private Date extractExpiration(String token) {
        return extractClaim(token, Claims::getExpiration);
    }

    // generate token with user details as parameter
    public String generateToken(Utilisateur userDetails) {
        return generateToken(Map.of(), userDetails);
    }

    // generate token with extra claims and user details as parameter
    public String generateToken(
            Map<String, Object> extraClaims,
            Utilisateur userDetails) {
        return Jwts
                .builder()
                .setClaims(extraClaims)
                .setId(userDetails.getId().toString())
                .claim("role", userDetails.getType())
                .setSubject(userDetails.getUsername())
                .setIssuedAt(new Date(System.currentTimeMillis()))
                .addClaims(Map.of("user_id", ((Utilisateur) userDetails).getId().toString()))
                .setExpiration(new Date(System.currentTimeMillis() + jwtExpiration))
                .signWith(getSigningKey(), SignatureAlgorithm.HS256)
                .compact();
    }

    public <T> T extractClaim(String token, Function<Claims, T> claimsResolver) {
        final Claims claims = extractAllClaims(token);
        return claimsResolver.apply(claims);
    }

    private Claims extractAllClaims(String token) {
        return Jwts
                // to pars the builder
                .parserBuilder()
                .setSigningKey(getSigningKey())
                .build()
                .parseClaimsJws(token)
                .getBody();
    }

    // get the key to sign the token
    private Key getSigningKey() {
        byte[] keyBytes = Decoders.BASE64.decode(SECRET_KEY);
        // Algorithm to sign the key
        return Keys.hmacShaKeyFor(keyBytes);

    }
}
