package com.mission.simeg.Entites.Auth;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class SsoRequest {
    private String email;
    private String provider; // e.g., "GOOGLE", "AZURE"
    private String token; // SSO token from client
    private String pictureUrl;
}
