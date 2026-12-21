package com.mission.simeg.Entites.Converter;

import com.mission.simeg.Entites.Enum.TacheStatus;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class TacheStatusConverter implements AttributeConverter<TacheStatus, String> {

    @Override
    public String convertToDatabaseColumn(TacheStatus status) {
        if (status == null) return null;
        return status.name();
    }

    @Override
    public TacheStatus convertToEntityAttribute(String dbData) {
        if (dbData == null) return null;
        
        // Handle common variations
        String normalized = dbData.trim().toUpperCase().replace(" ", "_");
        
        if (normalized.equals("EN_COURS") || normalized.equals("IN_PROGRESS")) {
            return TacheStatus.IN_PROGRESS;
        }
        if (normalized.equals("TERMINE") || normalized.equals("RESOLVED") || normalized.equals("COMPLETED")) {
            return TacheStatus.RESOLVED;
        }
        if (normalized.equals("OPEN") || normalized.equals("OUVERT")) {
            return TacheStatus.OPEN;
        }

        
        try {
            return TacheStatus.valueOf(normalized);
        } catch (IllegalArgumentException e) {
            return null;
        }
    }
}
