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
public class AITaskSuggestionRequest {
    private String taskTitle;
    private String description;
    private String priority;
    private Long projectId;
    private List<Long> teamMemberIds;
}
