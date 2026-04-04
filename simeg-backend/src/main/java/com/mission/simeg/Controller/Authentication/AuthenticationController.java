package com.mission.simeg.Controller.Authentication;

import com.mission.simeg.Entites.Auth.AuthenticationRequest;
import com.mission.simeg.Entites.Auth.AuthenticationResponse;
import com.mission.simeg.Entites.Auth.SsoRequest;
import com.mission.simeg.Services.Impl.AuthenticationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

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

}
