package com.mission.simeg.DTO;

import com.mission.simeg.Entites.Enum.TypeReclamation;
import lombok.Data;

@Data
public class ReclamationRequest {
    private String description;
    private TypeReclamation type; // e.g., HARDWARE, ACCESS_RIGHTS...
    private String targetTeam; // "IT", "RH", "ADMIN"
}
