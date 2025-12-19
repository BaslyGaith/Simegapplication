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

                                                .requestMatchers(POST, "/api/Groups/**")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name(), TypeUser.RH.name(),
                                                                TypeUser.DIRECTOR.name(), TypeUser.MANAGER.name(),
                                                                TypeUser.EMPLOYE.name(), TypeUser.FINANCIAL.name())
                                                .requestMatchers(PUT, "/api/Groups/**")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name(), TypeUser.RH.name(),
                                                                TypeUser.DIRECTOR.name(), TypeUser.MANAGER.name(),
                                                                TypeUser.EMPLOYE.name(), TypeUser.FINANCIAL.name())
                                                .requestMatchers(DELETE, "/api/Groups/**")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name(), TypeUser.RH.name(),
                                                                TypeUser.DIRECTOR.name(), TypeUser.MANAGER.name(),
                                                                TypeUser.EMPLOYE.name(), TypeUser.FINANCIAL.name())
                                                .requestMatchers(GET, "/api/Groups/**")
                                                .authenticated()

                                                .requestMatchers(POST, "/conges/**")
                                                .authenticated()
                                                .requestMatchers(PUT, "/conges/**")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name(),
                                                                TypeUser.DIRECTOR.name(), TypeUser.MANAGER.name())
                                                .requestMatchers(DELETE, "/conges/**")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name())

                                                .requestMatchers(POST, "/Reclamation/**")
                                                .hasAnyAuthority(TypeUser.EMPLOYE.name(), TypeUser.RH.name(),
                                                                TypeUser.ADMINISTRATEUR.name())
                                                .requestMatchers(PUT, "/Reclamation/**")
                                                .hasAnyAuthority(TypeUser.RH.name(), TypeUser.ADMINISTRATEUR.name())
                                                .requestMatchers(DELETE, "/Reclamation/**")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name())

                                                .requestMatchers(POST, "/FeedBack/**")
                                                .hasAnyAuthority(TypeUser.EMPLOYE.name(),
                                                                TypeUser.ADMINISTRATEUR.name())
                                                .requestMatchers(DELETE, "/FeedBack/**")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name())

                                                // Tasks API - All authenticated users can manage tasks
                                                .requestMatchers("/Tasks/**", "/api/Tasks/**")
                                                .authenticated()

                                                .requestMatchers(POST, "/api/evaluations/**")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name(), TypeUser.RH.name(),
                                                                TypeUser.DIRECTOR.name(), TypeUser.MANAGER.name())
                                                .requestMatchers(PUT, "/api/evaluations/**")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name(), TypeUser.RH.name(),
                                                                TypeUser.DIRECTOR.name(), TypeUser.MANAGER.name())
                                                .requestMatchers(DELETE, "/api/evaluations/**")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name(), TypeUser.RH.name())
                                                .requestMatchers(PATCH, "/api/evaluations/**")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name(), TypeUser.RH.name(),
                                                                TypeUser.DIRECTOR.name(), TypeUser.MANAGER.name())
                                                .requestMatchers(GET, "/api/evaluations/**")
                                                .authenticated()

                                                .requestMatchers(POST, "/api/objectifs/**")
                                                .authenticated()
                                                .requestMatchers(PUT, "/api/objectifs/**")
                                                .authenticated()
                                                .requestMatchers(DELETE, "/api/objectifs/**")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name(), TypeUser.RH.name(),
                                                                TypeUser.DIRECTOR.name(), TypeUser.MANAGER.name())
                                                .requestMatchers(PATCH, "/api/objectifs/**")
                                                .authenticated()
                                                .requestMatchers(GET, "/api/objectifs/**")
                                                .authenticated()

                                                .requestMatchers(POST, "/api/depenses/**")
                                                .hasAnyAuthority(TypeUser.EMPLOYE.name(), TypeUser.FINANCIAL.name(),
                                                                TypeUser.ADMINISTRATEUR.name())
                                                .requestMatchers(PUT, "/api/depenses/**")
                                                .hasAnyAuthority(TypeUser.FINANCIAL.name(),
                                                                TypeUser.ADMINISTRATEUR.name())
                                                .requestMatchers(GET, "/api/depenses/**")
                                                .hasAnyAuthority(TypeUser.EMPLOYE.name(), TypeUser.FINANCIAL.name(),
                                                                TypeUser.ADMINISTRATEUR.name())
                                                .requestMatchers(DELETE, "/api/depenses/**")
                                                .hasAnyAuthority(TypeUser.FINANCIAL.name(),
                                                                TypeUser.ADMINISTRATEUR.name())

                                                // Leave Request API - All authenticated users can create and view
                                                .requestMatchers(POST, "/api/leave-requests/**")
                                                .authenticated()
                                                .requestMatchers(GET, "/api/leave-requests/**")
                                                .authenticated()
                                                .requestMatchers(PATCH, "/api/leave-requests/**")
                                                .authenticated()
                                                .requestMatchers(DELETE, "/api/leave-requests/**")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name(), TypeUser.RH.name())

                                                // 360 Feedback API - HR and Admin can create cycles
                                                .requestMatchers(POST, "/api/feedback360")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name(), TypeUser.RH.name())
                                                .requestMatchers(PATCH, "/api/feedback360/*/close",
                                                                "/api/feedback360/*/status")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name(), TypeUser.RH.name())
                                                // All authenticated users can view and respond to feedback
                                                .requestMatchers(GET, "/api/feedback360/**")
                                                .authenticated()
                                                .requestMatchers(POST, "/api/feedback360/*/respond")
                                                .authenticated()

                                                // Training API - HR and Admin can create/modify trainings
                                                .requestMatchers(POST, "/api/trainings", "/api/trainings/*")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name(), TypeUser.RH.name())
                                                .requestMatchers(PUT, "/api/trainings/*")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name(), TypeUser.RH.name())
                                                .requestMatchers(DELETE, "/api/trainings/*")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name(), TypeUser.RH.name())
                                                // All authenticated users can view and enroll in trainings
                                                .requestMatchers(GET, "/api/trainings/**")
                                                .authenticated()
                                                .requestMatchers(POST, "/api/trainings/*/enroll/*")
                                                .authenticated()

                                                // Admin cleanup
                                                .requestMatchers(DELETE, "/api/admin/**")
                                                .hasAuthority(TypeUser.ADMINISTRATEUR.name())

                                                .requestMatchers("/api/support-requests/**")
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
