package com.mission.simeg.Entites.Enum;

import com.fasterxml.jackson.annotation.JsonValue;

public enum SupportRequestType {
    // IT Support Team
    CLIENT_EQUIPMENT_DECLARATION("Client Equipment Declaration", "IT_SUPPORT"),
    HARDWARE_ASSETS_MANAGEMENT("Hardware Assets Management", "IT_SUPPORT"),
    ACCESS_RIGHT_MANAGEMENT("Access Right Management", "IT_SUPPORT"),
    O365_SUPPORT("O365 Support", "IT_SUPPORT"),
    CYBERSECURITY("Cybersecurity", "IT_SUPPORT"),
    SOFTWARE("Software", "IT_SUPPORT"),
    CLOUD_RESOURCES("Cloud Resources", "IT_SUPPORT"),
    ON_PREMISE_SERVER("On-premise Server", "IT_SUPPORT"),
    NETWORK_INTERNET("Network/Internet", "IT_SUPPORT"),
    SOC_MONITORING("SOC Monitoring", "IT_SUPPORT"),
    EMPOWERED_CSR("Empowered CSR", "IT_SUPPORT"),
    AI_REQUESTS("AI Requests", "IT_SUPPORT"),

    // RH Team
    ATTESTATION_DE_TRAVAIL("Attestation de Travail", "RH"),
    TRAVEL_REQUEST("Travel Request", "RH"),
    SALARY_CERTIFICATE("Salary Certificate", "RH"),
    LEAVE_BALANCE_INQUIRY("Leave Balance Inquiry", "RH"),
    EMPLOYEE_DOCUMENT_REQUEST("Employee Document Request", "RH"),

    // Administrator Team
    NAME_CHANGE("Name Change", "ADMINISTRATOR"),
    ADDRESS_CHANGE("Address Change", "ADMINISTRATOR"),
    CONTRACT_MODIFICATION("Contract Modification", "ADMINISTRATOR"),
    ADMINISTRATIVE_DOCUMENT_REQUEST("Administrative Document Request", "ADMINISTRATOR");

    private final String displayName;
    private final String teamCategory;

    SupportRequestType(String displayName, String teamCategory) {
        this.displayName = displayName;
        this.teamCategory = teamCategory;
    }

    @JsonValue
    public String getDisplayName() {
        return displayName;
    }

    public String getTeamCategory() {
        return teamCategory;
    }

    public static SupportRequestType fromDisplayName(String displayName) {
        for (SupportRequestType type : values()) {
            if (type.displayName.equalsIgnoreCase(displayName)) {
                return type;
            }
        }
        return null;
    }

    public static java.util.List<SupportRequestType> getByTeamCategory(String teamCategory) {
        java.util.List<SupportRequestType> result = new java.util.ArrayList<>();
        for (SupportRequestType type : values()) {
            if (type.teamCategory.equalsIgnoreCase(teamCategory)) {
                result.add(type);
            }
        }
        return result;
    }
}
