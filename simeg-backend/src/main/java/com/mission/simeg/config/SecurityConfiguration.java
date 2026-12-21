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
                        "/api/debug-eval/**",
                        "/error"
        };

        private final JwtAuthenticationFilter jwtAuthFilter;
        private final AuthenticationProvider authenticationProvider;

        @Bean
        public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
                http
                                .csrf(AbstractHttpConfigurer::disable)
                                .cors(cors -> cors.configurationSource(request -> {
                                        // CONFIGURATION AZURE AD (OPTIONNEL POUR PFE)
                                        // Pour intégrer Azure AD pleinement, on ajouterait ici :
                                        // .oauth2Login(oauth2 -> oauth2.userInfoEndpoint(info ->
                                        // info.userService(customAzureService)))
                                        org.springframework.web.cors.CorsConfiguration config = new org.springframework.web.cors.CorsConfiguration();
                                        config.setAllowedOriginPatterns(java.util.Arrays.asList("*"));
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
                                                .authenticated() // All authenticated users can create their own
                                                                 // evaluation
                                                .requestMatchers(PUT, "/evaluations/**")
                                                .authenticated() // All authenticated users can update their own
                                                                 // evaluation
                                                .requestMatchers(DELETE, "/evaluations/**")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name(), TypeUser.RH.name())
                                                .requestMatchers(PATCH, "/evaluations/**")
                                                .authenticated() // All authenticated users can submit their evaluation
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

                                                .requestMatchers(GET, "/performance-campaign/**")
                                                .authenticated()
                                                .requestMatchers(POST, "/performance-campaign/**")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name(), TypeUser.RH.name())
                                                .requestMatchers(PATCH, "/performance-campaign/**")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name(), TypeUser.RH.name())

                                                // Leave Request API - All authenticated users can create and view
                                                .requestMatchers(GET, "/leave-requests/attachment/**")
                                                .permitAll() // Allow viewing in new tab
                                                .requestMatchers(POST, "/leave-requests/**")
                                                .authenticated()
                                                .requestMatchers(GET, "/leave-requests/**")
                                                .authenticated()
                                                .requestMatchers(PATCH, "/leave-requests/**")
                                                .authenticated()
                                                .requestMatchers(DELETE, "/leave-requests/**")
                                                .hasAnyAuthority(TypeUser.ADMINISTRATEUR.name(), TypeUser.RH.name())

                                                // Admin cleanup
                                                .requestMatchers(DELETE, "/admin/**")
                                                .hasAuthority(TypeUser.ADMINISTRATEUR.name())

                                                .requestMatchers("/support-requests/**")
                                                .authenticated()

                                                .requestMatchers("/notifications/**")
                                                .authenticated()

                                                // AutoSOCUser Agent — Outlook Automation Emails
                                                .requestMatchers("/v1/autosoc/**")
                                                .authenticated()

                                                .anyRequest()
                                                .authenticated())
                                .sessionManagement(session -> session.sessionCreationPolicy(STATELESS))
                                .authenticationProvider(authenticationProvider)
                                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
                return http.build();
        }
}
