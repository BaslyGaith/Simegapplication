package com.mission.simeg.Entites.Converter;

import com.mission.simeg.Entites.Enum.LeaveRequestStatus;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class LeaveRequestStatusConverter implements AttributeConverter<LeaveRequestStatus, String> {

    @Override
    public String convertToDatabaseColumn(LeaveRequestStatus status) {
        if (status == null) return null;
        return status.name();
    }

    @Override
    public LeaveRequestStatus convertToEntityAttribute(String dbData) {
        if (dbData == null) return null;
        try {
            return LeaveRequestStatus.valueOf(dbData.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            return null;
        }
    }
}
