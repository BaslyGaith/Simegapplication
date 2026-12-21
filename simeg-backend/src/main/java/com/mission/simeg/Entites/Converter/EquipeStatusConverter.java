package com.mission.simeg.Entites.Converter;

import com.mission.simeg.Entites.Enum.EquipeStatus;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class EquipeStatusConverter implements AttributeConverter<EquipeStatus, String> {

    @Override
    public String convertToDatabaseColumn(EquipeStatus status) {
        if (status == null) return null;
        return status.name();
    }

    @Override
    public EquipeStatus convertToEntityAttribute(String dbData) {
        if (dbData == null || dbData.isEmpty()) {
            // Log this as it might be the reason why all teams show as INACTIVE
            System.out.println(">>> [CONVERTER] Null or empty status in DB. Defaulting to INACTIVE.");
            return EquipeStatus.INACTIVE; 
        }
        
        String data = dbData.trim().toUpperCase();
        
        // Handle English variations
        if (data.equals("ACTIVE") || data.equals("ACTIVATED") || data.equals("0")) {
            return EquipeStatus.ACTIVE;
        }
        if (data.equals("INACTIVE") || data.equals("INACTIVATED") || data.equals("DESACTIVATED") || data.equals("1")) {
            return EquipeStatus.INACTIVE;
        }
        if (data.equals("DISSOLVED") || data.equals("2")) {
            return EquipeStatus.DISSOLVED;
        }

        // Handle French variations
        if (data.contains("ACTIVÉ") || data.contains("ACTIVE")) {
            return EquipeStatus.ACTIVE;
        }
        if (data.contains("DÉSACTIVÉ") || data.contains("INACTIF")) {
            return EquipeStatus.INACTIVE;
        }
        if (data.contains("DISSOUTE")) {
            return EquipeStatus.DISSOLVED;
        }
        
        try {
            return EquipeStatus.valueOf(data);
        } catch (IllegalArgumentException e) {
            System.err.println(">>> [CONVERTER] WARNING: Unknown status '" + dbData + "' in DB. Defaulting to INACTIVE.");
            return EquipeStatus.INACTIVE;
        }
    }
}
