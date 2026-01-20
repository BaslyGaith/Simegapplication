package com.mission.simeg.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.Configuration;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {
    private final JwtService jwtService;
    private final UserDetailsService userDetailsService;

    @Override
    protected void doFilterInternal(
            // Add non null from lang
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain) throws ServletException, IOException {

        System.out.println("=== JWT FILTER DEBUG ===");
        System.out.println("Request URI: " + request.getRequestURI());
        System.out.println("Request Method: " + request.getMethod());

        // Skip JWT authentication for OPTIONS requests (CORS preflight)
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            System.out.println("OPTIONS request detected - bypassing JWT filter for CORS preflight");
            filterChain.doFilter(request, response);
            return;
        }

        if (request.getServletPath().contains("/v1/auth") || request.getServletPath().contains("/api/v1/auth")) {
            System.out.println("Skipping auth endpoint: " + request.getServletPath());
            filterChain.doFilter(request, response);
            return;
        }
        final String authHeder = request.getHeader("Authorization");
        System.out.println("Authorization Header: "
                + (authHeder != null ? authHeder.substring(0, Math.min(20, authHeder.length())) + "..." : "NULL"));

        String jwt = null;
        String username = null;
        if (authHeder == null || !authHeder.startsWith("Bearer ")) {
            System.out.println("No valid Bearer token found - allowing request to proceed anonymously");
            filterChain.doFilter(request, response);
            return;
        }

        jwt = authHeder.substring(7);
        try {
            username = jwtService.extractUsername(jwt);
            System.out.println("JWT Filter - Extracted Username: " + username);
        } catch (Exception e) {
            System.out.println("JWT Filter - Error extracting username: " + e.getMessage());
        }

        if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {
            try {
                UserDetails userDetails = this.userDetailsService.loadUserByUsername(username);
                System.out.println("JWT Filter - User Authorities: " + userDetails.getAuthorities());
                if (jwtService.isTokenValid(jwt, userDetails)) {
                    UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                            userDetails,
                            null,
                            userDetails.getAuthorities());
                    authToken.setDetails(
                            new WebAuthenticationDetailsSource().buildDetails(request));
                    SecurityContextHolder.getContext().setAuthentication(authToken);
                    System.out.println("JWT Filter - Authentication SUCCESS: " + username);
                } else {
                    System.out.println("JWT Filter - Token INVALID for user: " + username);
                }
            } catch (Exception e) {
                System.out.println("JWT Filter - Error loading user details (possibly deleted): " + e.getMessage());
            }
        }
        filterChain.doFilter(request, response);
    }
}
