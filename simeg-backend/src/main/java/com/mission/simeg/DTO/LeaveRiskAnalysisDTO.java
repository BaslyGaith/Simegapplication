package com.mission.simeg.DTO;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LeaveRiskAnalysisDTO {
    private String riskLevel; // LOW, MEDIUM, HIGH, CRITICAL
    private int riskScore; // 0-100
    private String aiRecommendation;
    private List<OverlappingTaskDTO> overlappingTasks; // All tasks, for display
    private List<OverlappingTaskDTO> criticalTasks; // Filtered high-priority tasks
    private List<TeamOverlapDTO> teamAbsences; // Concurrent leaves in team
    private int totalOverlappingTasks;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OverlappingTaskDTO {
        private Long id;
        private String nom;
        private String projectName;
        private String priority;
        private int progress;
        private String deadline;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TeamOverlapDTO {
        private String employeeName;
        private String leaveType;
        private String status;
        private String period;
    }
}
