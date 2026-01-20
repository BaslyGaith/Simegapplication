package com.mission.simeg.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
public class RequestLoggingFilter extends OncePerRequestFilter {

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        System.out.println(">>> INCOMING REQUEST: " + request.getMethod() + " " + request.getRequestURI());
        System.out.println(">>> Context Path: " + request.getContextPath());
        System.out.println(">>> Servlet Path: " + request.getServletPath());
        System.out.println(">>> Authorization Header: " + request.getHeader("Authorization"));

        filterChain.doFilter(request, response);

        System.out.println("<<< RESPONSE STATUS: " + response.getStatus());
    }
}
