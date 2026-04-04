package com.mission.simeg.Entites;

import com.mission.simeg.Entites.Enum.EvaluationStatus;
import com.mission.simeg.Entites.Enum.EvaluationType;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@ToString(exclude = { "evaluateur", "evalue", "campaign", "individualObjectives" })
@EqualsAndHashCode(exclude = { "evaluateur", "evalue", "campaign", "individualObjectives" })
@FieldDefaults(level = AccessLevel.PRIVATE)
public class Evaluation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long id;

    String titre;

    @Enumerated(EnumType.STRING)
    @Column(name = "type", columnDefinition = "VARCHAR(50)")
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
    @Column(name = "status", columnDefinition = "VARCHAR(50)")
    EvaluationStatus status;

    @ManyToOne
    @JsonIgnoreProperties({ "password", "roles", "equipes", "equipesGerees", "tachesAssignees", "evaluationsRecues",
            "evaluationsDonnees", "objectifs", "presences" })
    @JoinColumn(name = "evaluateur_id")
    Utilisateur evaluateur; // Who is conducting the evaluation

    @Column(name = "evaluateur_id", insertable = false, updatable = false)
    Long evaluateurId;

    @ManyToOne
    @JsonIgnoreProperties({ "password", "roles", "equipes", "equipesGerees", "tachesAssignees", "evaluationsRecues",
            "evaluationsDonnees", "objectifs", "presences" })
    @JoinColumn(name = "evalue_id")
    Utilisateur evalue; // Who is being evaluated

    @Column(name = "evalue_id", insertable = false, updatable = false)
    Long evalueId;

    @ManyToOne
    @JoinColumn(name = "campaign_id")
    PerformanceCampaign campaign;

    @OneToMany(mappedBy = "evaluation", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    List<PerformanceObjective> individualObjectives = new ArrayList<>();

    LocalDate dateCreation;

    @PrePersist
    protected void onCreate() {
        dateCreation = LocalDate.now();
        if (status == null) {
            status = EvaluationStatus.DRAFT;
        }
    }

    // Manual Getters and Setters for core fields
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

    public EvaluationStatus getStatus() {
        return status;
    }

    public void setStatus(EvaluationStatus status) {
        this.status = status;
    }

    public PerformanceCampaign getCampaign() {
        return campaign;
    }

    public void setCampaign(PerformanceCampaign campaign) {
        this.campaign = campaign;
    }

    public List<PerformanceObjective> getIndividualObjectives() {
        return individualObjectives;
    }

    public void setIndividualObjectives(List<PerformanceObjective> individualObjectives) {
        this.individualObjectives = individualObjectives;
    }

    public Utilisateur getEvalue() {
        return evalue;
    }

    public void setEvalue(Utilisateur evalue) {
        this.evalue = evalue;
    }

    public Utilisateur getEvaluateur() {
        return evaluateur;
    }

    public void setEvaluateur(Utilisateur evaluateur) {
        this.evaluateur = evaluateur;
    }

    public Long getEvalueId() {
        return evalueId;
    }

    public void setEvalueId(Long evalueId) {
        this.evalueId = evalueId;
    }

    public Long getEvaluateurId() {
        return evaluateurId;
    }

    public void setEvaluateurId(Long evaluateurId) {
        this.evaluateurId = evaluateurId;
    }
}
