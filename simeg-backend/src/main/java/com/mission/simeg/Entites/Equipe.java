package com.mission.simeg.Entites;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.mission.simeg.Entites.Enum.Departement;
import com.mission.simeg.Entites.Enum.Domaine;
import com.mission.simeg.Services.UtilisateurService;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDate;
import java.util.ArrayList;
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
public class Equipe {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    long id;
    String nom;
    @Column(length = 50)
    @Convert(converter = com.mission.simeg.Entites.Converter.EquipeStatusConverter.class)
    com.mission.simeg.Entites.Enum.EquipeStatus status;
    String domaine;
    Departement departement;
    LocalDate creationDate;
    @Builder.Default
    @com.fasterxml.jackson.annotation.JsonProperty("deleted")
    boolean deleted = false;
    @Builder.Default
    @com.fasterxml.jackson.annotation.JsonProperty("nonRemovable")
    boolean nonRemovable = false;
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    @OneToMany(mappedBy = "team", fetch = FetchType.EAGER)
    @com.fasterxml.jackson.annotation.JsonIgnoreProperties({ "team", "taches" })
    @Builder.Default
    List<Projet> projets = new ArrayList<>();

    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    @ManyToMany
    @JoinTable(name = "equipe_membres", joinColumns = @JoinColumn(name = "equipe_id"), inverseJoinColumns = @JoinColumn(name = "utilisateur_id"))
    @Builder.Default
    List<Utilisateur> membres = new ArrayList<>();

    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    @ManyToOne
    @JoinColumn(name = "chef_id")
    Utilisateur chef;

    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    @ManyToOne
    @JoinColumn(name = "director_id")
    Utilisateur director;

    public void addProject(Projet project) {
        if (this.projets.isEmpty()) {
            this.projets.add(0, project);
        } else {
            this.projets.add(project);
        }
    }

    public void removeProject(Projet projet) {
        projets.remove(projet);
    }

    public void addMembre(Utilisateur membre) {
        this.membres.add(membre);
    }

    public void removeMembre(Utilisateur utilisateur) {
        membres.remove(utilisateur);
    }

    // Manual Getters and Setters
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

    public com.mission.simeg.Entites.Enum.EquipeStatus getStatus() {
        return status;
    }

    public void setStatus(com.mission.simeg.Entites.Enum.EquipeStatus status) {
        this.status = status;
    }

    public String getDomaine() {
        return domaine;
    }

    public void setDomaine(String domaine) {
        this.domaine = domaine;
    }

    public Departement getDepartement() {
        return departement;
    }

    public void setDepartement(Departement departement) {
        this.departement = departement;
    }

    public LocalDate getCreationDate() {
        return creationDate;
    }

    public void setCreationDate(LocalDate creationDate) {
        this.creationDate = creationDate;
    }

    @com.fasterxml.jackson.annotation.JsonProperty("deleted")
    public boolean isDeleted() {
        return deleted;
    }

    @com.fasterxml.jackson.annotation.JsonProperty("deleted")
    public void setDeleted(boolean deleted) {
        this.deleted = deleted;
    }

    @com.fasterxml.jackson.annotation.JsonProperty("nonRemovable")
    public boolean isNonRemovable() {
        return nonRemovable;
    }

    @com.fasterxml.jackson.annotation.JsonProperty("nonRemovable")
    public void setNonRemovable(boolean nonRemovable) {
        this.nonRemovable = nonRemovable;
    }

    public List<Projet> getProjets() {
        return projets;
    }

    public void setProjets(List<Projet> projets) {
        this.projets = projets;
    }

    public List<Utilisateur> getMembres() {
        return membres;
    }

    public void setMembres(List<Utilisateur> membres) {
        this.membres = membres;
    }

    public Utilisateur getChef() {
        return chef;
    }

    public void setChef(Utilisateur chef) {
        this.chef = chef;
    }

    public Utilisateur getDirector() {
        return director;
    }

    public void setDirector(Utilisateur director) {
        this.director = director;
    }
}
