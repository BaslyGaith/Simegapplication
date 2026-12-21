package com.mission.simeg.Entites;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;
import com.fasterxml.jackson.annotation.JsonIgnore;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@ToString
@EqualsAndHashCode
@FieldDefaults(level = AccessLevel.PRIVATE)
public class Projet {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    long id;
    String projectName;
    String projectDesc;
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    @ManyToOne
    @com.fasterxml.jackson.annotation.JsonIgnoreProperties({ "projets" })
    Equipe team;

    @Column(length = 50)
    com.mission.simeg.Entites.Enum.ProjetStatus status;
    @com.fasterxml.jackson.annotation.JsonProperty("nonRemovable")
    @Builder.Default
    boolean nonRemovable = false;
    @com.fasterxml.jackson.annotation.JsonFormat(pattern = "yyyy-MM-dd")
    LocalDate startDate;
    @com.fasterxml.jackson.annotation.JsonFormat(pattern = "yyyy-MM-dd")
    LocalDate endDate;

    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    @OneToMany(mappedBy = "projet", cascade = CascadeType.ALL)
    @Builder.Default
    List<Tache> taches = new ArrayList<>();

    // Manual Getters and Setters
    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
    }

    public String getProjectName() {
        return projectName;
    }

    public void setProjectName(String projectName) {
        this.projectName = projectName;
    }

    public String getProjectDesc() {
        return projectDesc;
    }

    public void setProjectDesc(String projectDesc) {
        this.projectDesc = projectDesc;
    }

    public Equipe getTeam() {
        return team;
    }

    public void setTeam(Equipe team) {
        this.team = team;
    }

    public com.mission.simeg.Entites.Enum.ProjetStatus getStatus() {
        return status;
    }

    public void setStatus(com.mission.simeg.Entites.Enum.ProjetStatus status) {
        this.status = status;
    }

    @com.fasterxml.jackson.annotation.JsonProperty("nonRemovable")
    public boolean isNonRemovable() {
        return nonRemovable;
    }

    @com.fasterxml.jackson.annotation.JsonProperty("nonRemovable")
    public void setNonRemovable(boolean nonRemovable) {
        this.nonRemovable = nonRemovable;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public void setEndDate(LocalDate endDate) {
        this.endDate = endDate;
    }

    public List<Tache> getTaches() {
        return taches;
    }

    public void setTaches(List<Tache> taches) {
        this.taches = taches;
    }

}
