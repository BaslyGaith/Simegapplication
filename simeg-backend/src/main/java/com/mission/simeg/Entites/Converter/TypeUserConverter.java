package com.mission.simeg.Entites.Converter;

import com.mission.simeg.Entites.Enum.TypeUser;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class TypeUserConverter implements AttributeConverter<TypeUser, String> {

    @Override
    public String convertToDatabaseColumn(TypeUser type) {
        if (type == null) return null;
        return type.name();
    }

    @Override
    public TypeUser convertToEntityAttribute(String dbData) {
        if (dbData == null) return null;
        
        try {
            return TypeUser.valueOf(dbData.toUpperCase().trim());
        } catch (IllegalArgumentException e) {
            // Handle common legacy values if any
            if (dbData.equalsIgnoreCase("Admin")) return TypeUser.ADMINISTRATEUR;
            if (dbData.equalsIgnoreCase("Employee")) return TypeUser.EMPLOYE;
            return null;
        }
    }
}
