package com.mission.simeg.Entites;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.mission.simeg.Entites.Enum.TacheStatus;
import com.mission.simeg.Entites.Enum.SupportRequestType;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDate;
import java.time.LocalDateTime;
import org.hibernate.annotations.UpdateTimestamp;
import java.util.ArrayList;
import java.util.List;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class Tache {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @EqualsAndHashCode.Include
    long id;

    String nom;
    String description;
    @Enumerated(EnumType.STRING)
    TacheStatus status;
    int progress;
    String priority;

    // Support Request fields
    @Enumerated(EnumType.STRING)
    SupportRequestType supportRequestType;

    @Builder.Default
    boolean isSupportRequest = false;

    @ManyToOne
    @com.fasterxml.jackson.annotation.JsonIgnoreProperties({ "password", "roles", "equipes", "equipesAsChef",
            "equipesAsDirector", "taches", "presences" })
    @ToString.Exclude
    Utilisateur createdBy;

    @OneToMany(mappedBy = "tache", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("createdAt DESC")
    @ToString.Exclude
    @Builder.Default
    java.util.Set<Commentaire> commentaires = new java.util.HashSet<>();

    String predecessors;
    LocalDate dateDebut;
    LocalDate dateFin;

    @ManyToOne
    @com.fasterxml.jackson.annotation.JsonIgnoreProperties({ "taches", "team", "groupe" })
    @ToString.Exclude
    Projet projet;

    @ManyToOne
    @JoinColumn(name = "supervisor_assigned_id")
    @com.fasterxml.jackson.annotation.JsonIgnoreProperties({ "equipes", "equipesAsChef", "equipesAsDirector" })
    @ToString.Exclude
    Utilisateur superviser;

    @ManyToMany
    @JoinTable(name = "tache_membres", joinColumns = @JoinColumn(name = "tache_id"), inverseJoinColumns = @JoinColumn(name = "utilisateur_id"))
    @com.fasterxml.jackson.annotation.JsonIgnoreProperties({ "equipes", "equipesAsChef", "equipesAsDirector" })
    @ToString.Exclude
    @Builder.Default
    java.util.Set<Utilisateur> membres = new java.util.HashSet<>();

    @OneToMany(mappedBy = "tache", cascade = CascadeType.ALL, orphanRemoval = true)
    @ToString.Exclude
    @Builder.Default
    java.util.Set<SousTache> sousTaches = new java.util.HashSet<>();

    @UpdateTimestamp
    LocalDateTime updatedAt;

    @org.hibernate.annotations.CreationTimestamp
    @Column(updatable = false)
    LocalDateTime createdAt;

    @OneToMany(mappedBy = "tache", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("modifiedAt DESC")
    @ToString.Exclude
    @Builder.Default
    java.util.Set<TacheHistory> historique = new java.util.HashSet<>();

    @ManyToMany
    @JoinTable(name = "tache_participants", joinColumns = @JoinColumn(name = "tache_id"), inverseJoinColumns = @JoinColumn(name = "utilisateur_id"))
    @com.fasterxml.jackson.annotation.JsonIgnoreProperties({ "equipes", "equipesAsChef", "equipesAsDirector" })
    @ToString.Exclude
    @Builder.Default
    java.util.Set<Utilisateur> participants = new java.util.HashSet<>();

    // Manual Getters and Setters to fix build failure
    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
    }

    public String getNom() {
        return nom;
    }

    public void setNom(String nom) {
        this.nom = nom;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public TacheStatus getStatus() {
        return status;
    }

    public void setStatus(TacheStatus status) {
        this.status = status;
    }

    public int getProgress() {
        return progress;
    }

    public void setProgress(int progress) {
        this.progress = progress;
    }

    public String getPriority() {
        return priority;
    }

    public void setPriority(String priority) {
        this.priority = priority;
    }

    public Utilisateur getCreatedBy() {
        return createdBy;
    }

    public void setCreatedBy(Utilisateur createdBy) {
        this.createdBy = createdBy;
    }

    public java.util.Set<Commentaire> getCommentaires() {
        return commentaires;
    }

    public void setCommentaires(java.util.Set<Commentaire> commentaires) {
        this.commentaires = commentaires;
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

    public Projet getProjet() {
        return projet;
    }

    public void setProjet(Projet projet) {
        this.projet = projet;
    }

    public Utilisateur getSuperviser() {
        return superviser;
    }

    public void setSuperviser(Utilisateur superviser) {
        this.superviser = superviser;
    }

    public java.util.Set<Utilisateur> getMembres() {
        return membres;
    }

    public void setMembres(java.util.Set<Utilisateur> membres) {
        this.membres = membres;
    }

    public java.util.Set<SousTache> getSousTaches() {
        return sousTaches;
    }

    public void setSousTaches(java.util.Set<SousTache> sousTaches) {
        this.sousTaches = sousTaches;
    }

    public java.util.Set<Utilisateur> getParticipants() {
        return participants;
    }

    public void setParticipants(java.util.Set<Utilisateur> participants) {
        this.participants = participants;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public java.util.Set<TacheHistory> getHistorique() {
        return historique;
    }

    public void setHistorique(java.util.Set<TacheHistory> historique) {
        this.historique = historique;
    }
}
