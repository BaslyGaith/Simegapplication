package com.mission.simeg.DTO;

import lombok.Builder;
import lombok.Data;
import java.util.List;

@Data
@Builder
public class TaskDetailsDTO {
    private String taskName;
    private String dossierName;
    private String projectName;
    private String status;
    private List<String> memberNames;
}
