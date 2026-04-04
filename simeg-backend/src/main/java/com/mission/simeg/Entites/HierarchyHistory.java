package com.mission.simeg.Entites;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;
import java.time.LocalDateTime;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class HierarchyHistory {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long id;

    @ManyToOne
    @JoinColumn(name = "user_id")
    @JsonIgnoreProperties({ "subordinates", "supervisor", "password", "equipes", "equipesGerees", "tachesAssignees",
            "evaluationsRecues", "evaluationsDonnees", "objectifs", "presences" })
    Utilisateur user;

    @ManyToOne
    @JoinColumn(name = "supervisor_id")
    @JsonIgnoreProperties({ "subordinates", "supervisor", "password", "equipes", "equipesGerees", "tachesAssignees",
            "evaluationsRecues", "evaluationsDonnees", "objectifs", "presences" })
    Utilisateur supervisor;

    String actionType; // CREATED, ASSIGNED, UNASSIGNED
    LocalDateTime startDate;
    LocalDateTime endDate;

    String supervisorName; // For quick reference if supervisor is deleted
    String userPoste; // Role at the time of history
}
