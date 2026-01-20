package com.mission.simeg.DTO;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AIChatResponse {
    private String response;
    private List<AIAction> suggestedActions;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AIAction {
        private String type; // "CREATE_TASK", "VIEW_PROJECT", etc.
        private String label;
        private Map<String, Object> params;
    }
}
