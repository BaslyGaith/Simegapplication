package com.mission.simeg.Entites.Converter;

import com.mission.simeg.Entites.Enum.ObjectifPriorite;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class ObjectifPrioriteConverter implements AttributeConverter<ObjectifPriorite, String> {

    @Override
    public String convertToDatabaseColumn(ObjectifPriorite priorite) {
        if (priorite == null) return null;
        return priorite.name();
    }

    @Override
    public ObjectifPriorite convertToEntityAttribute(String dbData) {
        if (dbData == null) return null;
        try {
            return ObjectifPriorite.valueOf(dbData.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            return null;
        }
    }
}
