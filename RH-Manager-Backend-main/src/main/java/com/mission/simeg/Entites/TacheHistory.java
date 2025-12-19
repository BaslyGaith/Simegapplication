package com.mission.simeg.Entites;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class TacheHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    long id;

    String action; // e.g. "Status Change", "Update"
    String description; // e.g. "Changed status from OPEN to IN_PROGRESS"

    @CreationTimestamp
    LocalDateTime modifiedAt;

    @ManyToOne
    @JsonIgnoreProperties({ "password", "roles", "equipes", "equipesAsChef", "equipesAsDirector", "taches" })
    Utilisateur modifiedBy;

    @ManyToOne
    @JsonIgnoreProperties("historique") // Prevent infinite recursion
    Tache tache;
}
