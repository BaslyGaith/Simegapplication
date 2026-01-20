package com.mission.simeg.config;

import com.mission.simeg.Entites.Enum.TypeUser;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import static org.springframework.http.HttpMethod.DELETE;
import static org.springframework.http.HttpMethod.GET;
import static org.springframework.http.HttpMethod.POST;
import static org.springframework.http.HttpMethod.PUT;
import static org.springframework.http.HttpMethod.PATCH;
import static org.springframework.security.config.http.SessionCreationPolicy.STATELESS;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
@EnableMethodSecurity
public class SecurityConfiguration {

        private static final String[] WHITE_LIST_URL = {
                        "/v1/auth/**",
                        "/ws/**", // WebSocket endpoint
                        "/error"
        };

        private final JwtAuthenticationFilter jwtAuthFilter;
        private final AuthenticationProvider authenticationProvider;

        @Bean
        public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
                http
                                .csrf(AbstractHttpConfigurer::disable)
                                .cors(cors -> cors.configurationSource(request -> {
                                        org.springframework.web.cors.CorsConfiguration config = new org.springframework.web.cors.CorsConfiguration();
                                        config.setAllowedOrigins(java.util.Arrays.asList("http://localhost:4200",
                                                        "http://localhost:4201"));
                                        config.setAllowedMethods(java.util.Arrays.asList("GET", "POST", "PUT", "DELETE",
                                                        "PATCH", "OPTIONS"));
                                        config.setAllowedHeaders(java.util.Arrays.asList("*"));
                                        config.setExposedHeaders(
                                                        java.util.Arrays.asList("Authorization", "Content-Type"));
                                        config.setAllowCredentials(true);
                                        config.setMaxAge(3600L);
                                        return config;
                                }))
                                .authorizeHttpRequests(req -> req.requestMatchers(WHITE_LIST_URL)
                                                .permitAll()
                                                .requestMatchers(org.springframework.http.HttpMethod.OPTIONS, "/**")
                                                .permitAll() // Allow CORS preflight requests

                                                .requestMatchers("/calendar-export/**", "/api/calendar-export/**")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name(), TypeUser.RH.name(),
                                                                TypeUser.FINANCIAL.name())
                                                .requestMatchers(POST, "/utilisateur/uploadFile/**")
                                                .authenticated() // Allow all authenticated users to upload profile
                                                                 // image
                                                .requestMatchers(POST, "/utilisateur/**")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name(), TypeUser.RH.name())
                                                .requestMatchers(PUT, "/utilisateur/**")
                                                .authenticated() // Allow all authenticated users to update (backend
                                                                 // validates own profile)
                                                .requestMatchers(GET, "/utilisateur/downloadFile/**")
                                                .permitAll() // Allow all users (including unauthenticated browsers) to
                                                             // download profile images
                                                             // images
                                                .requestMatchers(DELETE, "/utilisateur/**")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name())

                                                .requestMatchers(POST, "/Project/**")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name(), TypeUser.RH.name(),
                                                                TypeUser.DIRECTOR.name(), TypeUser.MANAGER.name(),
                                                                TypeUser.FINANCIAL.name(), TypeUser.EMPLOYE.name())
                                                .requestMatchers(PUT, "/Project/**")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name(), TypeUser.RH.name(),
                                                                TypeUser.DIRECTOR.name(), TypeUser.MANAGER.name(),
                                                                TypeUser.FINANCIAL.name())
                                                .requestMatchers(DELETE, "/Project/**")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name(), TypeUser.RH.name(),
                                                                TypeUser.DIRECTOR.name(), TypeUser.MANAGER.name())

                                                .requestMatchers(POST, "/Equipe/**")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name(), TypeUser.RH.name(),
                                                                TypeUser.DIRECTOR.name(), TypeUser.MANAGER.name(),
                                                                TypeUser.FINANCIAL.name())
                                                .requestMatchers(PUT, "/Equipe/**")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name(), TypeUser.RH.name(),
                                                                TypeUser.DIRECTOR.name(), TypeUser.MANAGER.name(),
                                                                TypeUser.FINANCIAL.name())
                                                .requestMatchers(DELETE, "/Equipe/**")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name(), TypeUser.RH.name(),
                                                                TypeUser.DIRECTOR.name(), TypeUser.MANAGER.name())
                                                .requestMatchers(PATCH, "/Equipe/**")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name(), TypeUser.RH.name(),
                                                                TypeUser.DIRECTOR.name(), TypeUser.MANAGER.name(),
                                                                TypeUser.FINANCIAL.name())

                                                // Tasks API - All authenticated users can manage tasks
                                                .requestMatchers("/Tasks/**", "/api/Tasks/**")
                                                .authenticated()

                                                .requestMatchers(POST, "/evaluations/**")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name(), TypeUser.RH.name(),
                                                                TypeUser.DIRECTOR.name(), TypeUser.MANAGER.name())
                                                .requestMatchers(PUT, "/evaluations/**")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name(), TypeUser.RH.name(),
                                                                TypeUser.DIRECTOR.name(), TypeUser.MANAGER.name())
                                                .requestMatchers(DELETE, "/evaluations/**")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name(), TypeUser.RH.name())
                                                .requestMatchers(PATCH, "/evaluations/**")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name(), TypeUser.RH.name(),
                                                                TypeUser.DIRECTOR.name(), TypeUser.MANAGER.name())
                                                .requestMatchers(GET, "/evaluations/**")
                                                .authenticated()

                                                .requestMatchers(POST, "/objectifs/**")
                                                .authenticated()
                                                .requestMatchers(PUT, "/objectifs/**")
                                                .authenticated()
                                                .requestMatchers(DELETE, "/objectifs/**")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name(), TypeUser.RH.name(),
                                                                TypeUser.DIRECTOR.name(), TypeUser.MANAGER.name())
                                                .requestMatchers(PATCH, "/objectifs/**")
                                                .authenticated()
                                                .requestMatchers(GET, "/objectifs/**")
                                                .authenticated()

                                                .requestMatchers(POST, "/depenses/**")
                                                .hasAnyAuthority(TypeUser.EMPLOYE.name(), TypeUser.FINANCIAL.name(),
                                                                TypeUser.ADMINISTRATEUR.name())
                                                .requestMatchers(PUT, "/depenses/**")
                                                .hasAnyAuthority(TypeUser.FINANCIAL.name(),
                                                                TypeUser.ADMINISTRATEUR.name())
                                                .requestMatchers(GET, "/depenses/**")
                                                .hasAnyAuthority(TypeUser.EMPLOYE.name(), TypeUser.FINANCIAL.name(),
                                                                TypeUser.ADMINISTRATEUR.name())
                                                .requestMatchers(DELETE, "/depenses/**")
                                                .hasAnyAuthority(TypeUser.FINANCIAL.name(),
                                                                TypeUser.ADMINISTRATEUR.name())

                                                // Leave Request API - All authenticated users can create and view
                                                .requestMatchers(POST, "/leave-requests/**")
                                                .authenticated()
                                                .requestMatchers(GET, "/leave-requests/**")
                                                .authenticated()
                                                .requestMatchers(PATCH, "/leave-requests/**")
                                                .authenticated()
                                                .requestMatchers(DELETE, "/leave-requests/**")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name(), TypeUser.RH.name())

                                                // 360 Feedback API - HR and Admin can create cycles
                                                .requestMatchers(POST, "/feedback360")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name(), TypeUser.RH.name())
                                                .requestMatchers(PATCH, "/feedback360/*/close",
                                                                "/feedback360/*/status")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name(), TypeUser.RH.name())
                                                // All authenticated users can view and respond to feedback
                                                .requestMatchers(GET, "/feedback360/**")
                                                .authenticated()
                                                .requestMatchers(POST, "/feedback360/*/respond")
                                                .authenticated()

                                                // Admin cleanup
                                                .requestMatchers(DELETE, "/admin/**")
                                                .hasAuthority(TypeUser.ADMINISTRATEUR.name())

                                                .requestMatchers("/support-requests/**")
                                                .authenticated()

                                                .requestMatchers("/notifications/**")
                                                .authenticated()

                                                .anyRequest()
                                                .authenticated())
                                .sessionManagement(session -> session.sessionCreationPolicy(STATELESS))
                                .authenticationProvider(authenticationProvider)
                                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
                return http.build();
        }
}
