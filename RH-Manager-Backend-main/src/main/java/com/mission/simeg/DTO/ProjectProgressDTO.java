package com.mission.simeg.DTO;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class ProjectProgressDTO {
    private Long projectId;
    private String projectName;
    private String teamName;
    private Long teamId;
    private Integer totalTasks;
    private Integer completedTasks;
    private Integer inProgressTasks;
    private Integer openTasks;
    private Double progressPercentage;
    private Integer overdueTasks;
    private String status; // "ON_TRACK", "AT_RISK", "BEHIND"
}
