package com.mission.simeg.Entites.Enum;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum TacheStatus {
    OPEN,
    IN_PROGRESS,
    RESOLVED;

    public String getStatusName() {
        if (this == IN_PROGRESS) return "In Progress";
        if (this == RESOLVED) return "Resolved";
        return "Open";
    }

    @JsonCreator
    public static TacheStatus fromString(String value) {
        if (value == null) return null;
        String normalized = value.trim().toUpperCase().replace(" ", "_");
        for (TacheStatus status : TacheStatus.values()) {
            if (status.name().equals(normalized)) {
                return status;
            }
        }
        // Fallback for common variations
        if (normalized.contains("PROGRESS")) return IN_PROGRESS;
        if (normalized.contains("RESOLVE")) return RESOLVED;
        return OPEN;
    }
}
