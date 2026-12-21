package com.mission.simeg.Entites.Converter;

import com.mission.simeg.Entites.Enum.LeaveType;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class LeaveTypeConverter implements AttributeConverter<LeaveType, String> {

    @Override
    public String convertToDatabaseColumn(LeaveType type) {
        if (type == null) return null;
        return type.name();
    }

    @Override
    public LeaveType convertToEntityAttribute(String dbData) {
        if (dbData == null) return null;
        try {
            return LeaveType.valueOf(dbData.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            return null;
        }
    }
}
