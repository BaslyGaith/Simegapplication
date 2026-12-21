package com.mission.simeg.Entites.Enum;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum ProjetStatus {
    OPEN,
    ACTIVE,
    ON_HOLD,
    CLOSED;

    public String getStatusName() {
        if (this == ON_HOLD) return "On Hold";
        return this.name().charAt(0) + this.name().substring(1).toLowerCase();
    }

    @JsonCreator
    public static ProjetStatus fromString(String value) {
        if (value == null) return null;
        String normalized = value.trim().toUpperCase().replace(" ", "_");
        for (ProjetStatus status : ProjetStatus.values()) {
            if (status.name().equals(normalized)) {
                return status;
            }
        }
        return OPEN;
    }
}
