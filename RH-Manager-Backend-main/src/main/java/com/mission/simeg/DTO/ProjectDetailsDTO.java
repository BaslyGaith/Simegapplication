package com.mission.simeg.DTO;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.Date;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProjectDetailsDTO {
    private Long id;
    private String projectName;
    private String projectDesc;
    private String status;
    private LocalDateTime startDate;
    private Date endDate;
    private TeamDTO team;
    private GroupDTO groupe;
    private List<TaskDTO> taches;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TeamDTO {
        private Long id;
        private String nom;
        private UserDTO chef;
        private UserDTO director;
        private List<UserDTO> membres;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class GroupDTO {
        private Long id;
        private String name;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UserDTO {
        private Long id;
        private String nom;
        private String prenom;
        private String email;
        private String poste;
        private String profileImage;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TaskDTO {
        private Long id;
        private String nom;
        private String description;
        private String status;
        private String priority;
        private java.time.LocalDate dateDebut;
        private java.time.LocalDate dateFin;
        private int progress;
        private List<UserDTO> membres;
    }
}
