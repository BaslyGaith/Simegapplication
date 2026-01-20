package com.mission.simeg.Controller.Authentication;

import com.mission.simeg.Entites.Auth.AuthenticationRequest;
import com.mission.simeg.Entites.Auth.AuthenticationResponse;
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

    // Only secure email+password authentication is allowed
    // User registration is handled by Admin through the secured /utilisateur
    // endpoint
    @PostMapping("/authenticate")
    public ResponseEntity<AuthenticationResponse> authenticate(
            @RequestBody AuthenticationRequest authenticationRequest) {
        return ResponseEntity.ok(authenticationService.authenticate(authenticationRequest));
    }

}
