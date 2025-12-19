package com.mission.simeg.Entites;

import com.mission.simeg.Entites.Enum.ApprovalStatus;
import com.mission.simeg.Entites.Enum.TacheStatus;
import com.mission.simeg.Entites.Enum.ApprovalStatus;
import com.mission.simeg.Entites.Enum.TypeReclamation;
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
public class Reclamation {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long id;
    LocalDate dateSoumission;
    LocalDate dateCloture;
    String titre;
    String description;
    @Enumerated(EnumType.STRING)
    TypeReclamation typeReclamation;
    @Enumerated(EnumType.STRING)
    ApprovalStatus status;

    @ManyToOne
    Utilisateur utilisateurReclamation;

    // Manual Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public LocalDate getDateSoumission() {
        return dateSoumission;
    }

    public void setDateSoumission(LocalDate dateSoumission) {
        this.dateSoumission = dateSoumission;
    }

    public LocalDate getDateCloture() {
        return dateCloture;
    }

    public void setDateCloture(LocalDate dateCloture) {
        this.dateCloture = dateCloture;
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

    public TypeReclamation getTypeReclamation() {
        return typeReclamation;
    }

    public void setTypeReclamation(TypeReclamation typeReclamation) {
        this.typeReclamation = typeReclamation;
    }

    public ApprovalStatus getStatus() {
        return status;
    }

    public void setStatus(ApprovalStatus status) {
        this.status = status;
    }

    public Utilisateur getUtilisateurReclamation() {
        return utilisateurReclamation;
    }

    public void setUtilisateurReclamation(Utilisateur utilisateurReclamation) {
        this.utilisateurReclamation = utilisateurReclamation;
    }
}
