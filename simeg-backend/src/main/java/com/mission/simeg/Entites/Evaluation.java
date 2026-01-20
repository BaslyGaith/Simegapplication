package com.mission.simeg.Entites;

import com.mission.simeg.Entites.Enum.EvaluationStatus;
import com.mission.simeg.Entites.Enum.EvaluationType;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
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
public class Evaluation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long id;

    String titre;

    @Enumerated(EnumType.STRING)
    EvaluationType type;

    LocalDate dateEvaluation;

    Integer scoreGlobal; // Score from 1 to 5

    @Column(length = 2000)
    String commentaires;

    @Column(length = 1000)
    String objectifsAtteints;

    @Column(length = 1000)
    String pointsAmeliorer;

    @Enumerated(EnumType.STRING)
    EvaluationStatus status;

    @ManyToOne
    @JsonIgnoreProperties({ "password", "roles", "equipes", "equipesGerees", "tachesAssignees", "evaluationsRecues",
            "evaluationsDonnees", "objectifs", "presences" })
    @JoinColumn(name = "evaluateur_id")
    Utilisateur evaluateur; // Who is conducting the evaluation

    @ManyToOne
    @JsonIgnoreProperties({ "password", "roles", "equipes", "equipesGerees", "tachesAssignees", "evaluationsRecues",
            "evaluationsDonnees", "objectifs", "presences" })
    @JoinColumn(name = "evalue_id")
    Utilisateur evalue; // Who is being evaluated

    @ManyToOne
    @JoinColumn(name = "equipe_id")
    Equipe equipe; // Team context (optional)

    LocalDate dateCreation;

    @PrePersist
    protected void onCreate() {
        dateCreation = LocalDate.now();
        if (status == null) {
            status = EvaluationStatus.DRAFT;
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

    public EvaluationType getType() {
        return type;
    }

    public void setType(EvaluationType type) {
        this.type = type;
    }

    public LocalDate getDateEvaluation() {
        return dateEvaluation;
    }

    public void setDateEvaluation(LocalDate dateEvaluation) {
        this.dateEvaluation = dateEvaluation;
    }

    public Integer getScoreGlobal() {
        return scoreGlobal;
    }

    public void setScoreGlobal(Integer scoreGlobal) {
        this.scoreGlobal = scoreGlobal;
    }

    public String getCommentaires() {
        return commentaires;
    }

    public void setCommentaires(String commentaires) {
        this.commentaires = commentaires;
    }

    public String getObjectifsAtteints() {
        return objectifsAtteints;
    }

    public void setObjectifsAtteints(String objectifsAtteints) {
        this.objectifsAtteints = objectifsAtteints;
    }

    public String getPointsAmeliorer() {
        return pointsAmeliorer;
    }

    public void setPointsAmeliorer(String pointsAmeliorer) {
        this.pointsAmeliorer = pointsAmeliorer;
    }

    public EvaluationStatus getStatus() {
        return status;
    }

    public void setStatus(EvaluationStatus status) {
        this.status = status;
    }

    public Utilisateur getEvaluateur() {
        return evaluateur;
    }

    public void setEvaluateur(Utilisateur evaluateur) {
        this.evaluateur = evaluateur;
    }

    public Utilisateur getEvalue() {
        return evalue;
    }

    public void setEvalue(Utilisateur evalue) {
        this.evalue = evalue;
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
