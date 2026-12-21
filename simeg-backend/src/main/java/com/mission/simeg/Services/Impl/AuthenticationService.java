package com.mission.simeg.Services.Impl;

import com.mission.simeg.Entites.Auth.AuthenticationRequest;
import com.mission.simeg.Entites.Auth.AuthenticationResponse;
import com.mission.simeg.Entites.Auth.SsoRequest;
import com.mission.simeg.Entites.Presence;
import com.mission.simeg.Entites.Utilisateur;
import com.mission.simeg.Repositories.PresenceRepository;
import com.mission.simeg.Repositories.UtilisateurRepository;
import com.mission.simeg.Services.EmailService;
import com.mission.simeg.config.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthenticationService {
    private final UtilisateurRepository utilisateurRepository;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final PresenceRepository presenceRepository;
    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;

    public AuthenticationResponse authenticate(AuthenticationRequest authenticationRequest) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        authenticationRequest.getEmail(),
                        authenticationRequest.getPassword()));
        var user = utilisateurRepository.findByEmail(authenticationRequest.getEmail()).orElse(null);

        if (user != null && !user.isEnabled()) {
            throw new RuntimeException(
                    "ACCOUNT_DISABLED: Votre compte est désactivé. Veuillez contacter l'administrateur.");
        }

        recordPresence(user);
        var jwt = jwtService.generateToken(user);
        AuthenticationResponse response = new AuthenticationResponse();
        response.setToken(jwt);
        return response;
    }

    public AuthenticationResponse ssoAuthenticate(SsoRequest ssoRequest) {
        String email = ssoRequest.getEmail();
        String provider = ssoRequest.getProvider();

        // 1. Enforce Domain/Provider Affinity
        if ("Google".equalsIgnoreCase(provider)) {
            if (!email.toLowerCase().endsWith("@gmail.com")) {
                throw new RuntimeException("PROVIDER_MISMATCH: Le bouton Google est réservé aux comptes @gmail.com.");
            }
        } else if ("Azure AD".equalsIgnoreCase(provider)) {
            if (!email.toLowerCase().endsWith("@vermeg.com")) {
                throw new RuntimeException(
                        "PROVIDER_MISMATCH: Le bouton Microsoft est réservé aux comptes @vermeg.com.");
            }
            // LOGIQUE MICROSOFT (PFE) : Ici, nous pourrions ajouter une validation via MS
            // Graph API
            // AzureAdValidator.verifyToken(ssoRequest.getToken());
        }

        // 2. Restricted SSO: Only allow users already created by an administrator in
        // the database
        Utilisateur user = utilisateurRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException(
                        "ACCOUNT_NOT_FOUND: Votre compte (" + email
                                + ") n'a pas encore été créé par l'administrateur."));

        // 3. Check if account is enabled
        if (!user.isEnabled()) {
            throw new RuntimeException("ACCOUNT_DISABLED: Ce compte est désactivé.");
        }

        // Update profile image if SSO provides a fresh one
        if (ssoRequest.getPictureUrl() != null && !ssoRequest.getPictureUrl().equals(user.getProfileImage())) {
            user.setProfileImage(ssoRequest.getPictureUrl());
            utilisateurRepository.save(user);
        }

        recordPresence(user);
        var jwt = jwtService.generateToken(user);
        return AuthenticationResponse.builder().token(jwt).build();
    }

    private void recordPresence(Utilisateur user) {
        if (user == null)
            return;
        Presence p = new Presence();
        LocalDate l = LocalDate.now();
        p.setDate(l);
        p.setPresence(true);
        p.setUtilisateur(user);
        presenceRepository.save(p);
    }

    public AuthenticationResponse authenticateWithuserId(long userId) {
        var user = utilisateurRepository.findById((long) userId).orElse(null);
        var jwt = jwtService.generateToken(user);
        return AuthenticationResponse.builder().token(jwt).build();
    }
    public Map<String, String> forgotPassword(String email) {
        Utilisateur user = utilisateurRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException(
                        "USER_NOT_FOUND: Aucun compte trouvé avec cet email."));

        String token = UUID.randomUUID().toString();
        user.setPasswordResetToken(token);
        user.setPasswordResetTokenExpiry(LocalDateTime.now().plusHours(1));
        utilisateurRepository.save(user);

        String resetLink = System.getenv("FRONTEND_URL") != null ? System.getenv("FRONTEND_URL") + "/reset-password?token=" + token : "http://10.6.140.123/reset-password?token=" + token;
        emailService.sendPasswordResetEmail(email, resetLink);

        return Map.of("message", "Un email de réinitialisation a été envoyé à " + email);
    }

    public Map<String, String> resetPassword(String token, String newPassword) {
        Utilisateur user = utilisateurRepository.findByPasswordResetToken(token)
                .orElseThrow(() -> new RuntimeException(
                        "TOKEN_INVALID: Lien invalide. Veuillez recommencer la procédure."));

        if (user.getPasswordResetTokenExpiry() == null ||
                LocalDateTime.now().isAfter(user.getPasswordResetTokenExpiry())) {
            throw new RuntimeException("TOKEN_EXPIRED: Ce lien a expiré. Veuillez recommencer.");
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        user.setPasswordResetToken(null);
        user.setPasswordResetTokenExpiry(null);
        utilisateurRepository.save(user);

        return Map.of("message", "Mot de passe réinitialisé avec succès.");
    }

}
