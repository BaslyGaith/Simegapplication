package com.mission.simeg.Entites.Converter;

import com.mission.simeg.Entites.Enum.ObjectifStatus;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class ObjectifStatusConverter implements AttributeConverter<ObjectifStatus, String> {

    @Override
    public String convertToDatabaseColumn(ObjectifStatus status) {
        if (status == null) return null;
        return status.name();
    }

    @Override
    public ObjectifStatus convertToEntityAttribute(String dbData) {
        if (dbData == null) return null;
        
        String normalized = dbData.trim().toUpperCase().replace(" ", "_");
        
        try {
            return ObjectifStatus.valueOf(normalized);
        } catch (IllegalArgumentException e) {
            // Add legacy mappings if needed
            if (normalized.equals("IN_PROGRESS")) return ObjectifStatus.IN_PROGRESS;
            return null;
        }
    }
}
