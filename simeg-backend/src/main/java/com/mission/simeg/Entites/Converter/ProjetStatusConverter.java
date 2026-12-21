package com.mission.simeg.Entites.Converter;

import com.mission.simeg.Entites.Enum.ProjetStatus;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class ProjetStatusConverter implements AttributeConverter<ProjetStatus, String> {

    @Override
    public String convertToDatabaseColumn(ProjetStatus status) {
        if (status == null) return null;
        return status.name();
    }

    @Override
    public ProjetStatus convertToEntityAttribute(String dbData) {
        if (dbData == null) return null;
        
        // Handle variations
        if (dbData.equalsIgnoreCase("Active") || dbData.equalsIgnoreCase("Activated")) {
            return ProjetStatus.ACTIVE;
        }
        if (dbData.equalsIgnoreCase("On Hold") || dbData.equalsIgnoreCase("On_Hold") || dbData.equalsIgnoreCase("OnHold")) {
            return ProjetStatus.ON_HOLD;
        }
        if (dbData.equalsIgnoreCase("Open")) {
            return ProjetStatus.OPEN;
        }
        if (dbData.equalsIgnoreCase("Closed")) {
            return ProjetStatus.CLOSED;
        }
        
        try {
            return ProjetStatus.valueOf(dbData.toUpperCase().replace(" ", "_"));
        } catch (IllegalArgumentException e) {
            return null;
        }
    }
}
