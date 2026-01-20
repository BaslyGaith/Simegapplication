package com.mission.simeg.Entites;

import com.mission.simeg.Entites.Enum.ObjectifPriorite;
import com.mission.simeg.Entites.Enum.ObjectifStatus;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDate;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@ToString
@EqualsAndHashCode
@FieldDefaults(level = AccessLevel.PRIVATE)
public class Objectif {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long id;

    String titre;

    @Column(length = 1000)
    String description;

    LocalDate dateDebut;
    LocalDate dateFin;

    @Builder.Default
    Integer progressPercentage = 0;

    @Enumerated(EnumType.STRING)
    ObjectifStatus status;

    @Enumerated(EnumType.STRING)
    ObjectifPriorite priorite;

    @ManyToOne
    @JoinColumn(name = "utilisateur_id")
    Utilisateur utilisateur; // Owner of the objective

    @ManyToOne
    @JoinColumn(name = "equipe_id")
    Equipe equipe; // Team objective (optional - for team-level goals)

    LocalDate dateCreation;

    @PrePersist
    protected void onCreate() {
        dateCreation = LocalDate.now();
        if (status == null) {
            status = ObjectifStatus.NOT_STARTED;
        }
        if (progressPercentage == null) {
            progressPercentage = 0;
        }
    }

    // Manual Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitre() {
        return titre;
    }

    public void setTitre(String titre) {
        this.titre = titre;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public LocalDate getDateDebut() {
        return dateDebut;
    }

    public void setDateDebut(LocalDate dateDebut) {
        this.dateDebut = dateDebut;
    }

    public LocalDate getDateFin() {
        return dateFin;
    }

    public void setDateFin(LocalDate dateFin) {
        this.dateFin = dateFin;
    }

    public Integer getProgressPercentage() {
        return progressPercentage;
    }

    public void setProgressPercentage(Integer progressPercentage) {
        this.progressPercentage = progressPercentage;
    }

    public ObjectifStatus getStatus() {
        return status;
    }

    public void setStatus(ObjectifStatus status) {
        this.status = status;
    }

    public ObjectifPriorite getPriorite() {
        return priorite;
    }

    public void setPriorite(ObjectifPriorite priorite) {
        this.priorite = priorite;
    }

    public Utilisateur getUtilisateur() {
        return utilisateur;
    }

    public void setUtilisateur(Utilisateur utilisateur) {
        this.utilisateur = utilisateur;
    }

    public Equipe getEquipe() {
        return equipe;
    }

    public void setEquipe(Equipe equipe) {
        this.equipe = equipe;
    }

    public LocalDate getDateCreation() {
        return dateCreation;
    }

    public void setDateCreation(LocalDate dateCreation) {
        this.dateCreation = dateCreation;
    }
}
