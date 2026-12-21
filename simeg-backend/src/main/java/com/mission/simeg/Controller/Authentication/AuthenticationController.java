package com.mission.simeg.Controller.Authentication;

import com.mission.simeg.Entites.Auth.AuthenticationRequest;
import com.mission.simeg.Entites.Auth.AuthenticationResponse;
import com.mission.simeg.Entites.Auth.ForgotPasswordRequest;
import com.mission.simeg.Entites.Auth.ResetPasswordRequest;
import com.mission.simeg.Entites.Auth.SsoRequest;
import com.mission.simeg.Services.Impl.AuthenticationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@CrossOrigin(origins = "*")
@RequestMapping("/v1/auth")
@RequiredArgsConstructor
public class AuthenticationController {
    private final AuthenticationService authenticationService;

    // Standard Email + Password
    @PostMapping("/authenticate")
    public ResponseEntity<AuthenticationResponse> authenticate(
            @RequestBody AuthenticationRequest authenticationRequest) {
        return ResponseEntity.ok(authenticationService.authenticate(authenticationRequest));
    }

    // Single Sign-On (Google/Azure etc)
    @PostMapping("/sso-authenticate")
    public ResponseEntity<AuthenticationResponse> ssoAuthenticate(
            @RequestBody SsoRequest ssoRequest) {
        return ResponseEntity.ok(authenticationService.ssoAuthenticate(ssoRequest));
    }

    // Forgot Password — sends reset link by email
    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, String>> forgotPassword(
            @RequestBody ForgotPasswordRequest request) {
        return ResponseEntity.ok(authenticationService.forgotPassword(request.getEmail()));
    }

    // Reset Password — validates token and sets new password
    @PostMapping("/reset-password")
    public ResponseEntity<Map<String, String>> resetPassword(
            @RequestBody ResetPasswordRequest request) {
        return ResponseEntity.ok(authenticationService.resetPassword(request.getToken(), request.getNewPassword()));
    }

}
