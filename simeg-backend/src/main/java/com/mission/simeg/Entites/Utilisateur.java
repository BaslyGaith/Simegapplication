package com.mission.simeg.Entites;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.mission.simeg.Entites.Enum.TypeUser;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EqualsAndHashCode
@FieldDefaults(level = AccessLevel.PRIVATE)
@JsonIgnoreProperties(ignoreUnknown = true)
public class Utilisateur implements UserDetails {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long id;
    String nom;
    String prenom;
    String email;
    String password;
    String Poste;
    boolean status;
    @Column(length = 50)
    TypeUser type;

    String departement; // Added field for Department

    // New HR fields
    String phone;
    String address;
    LocalDate dateNaissance;
    LocalDate dateEmbauche;
    Double salaire;
    String profileImage;
    @Builder.Default
    Double annualLeaveBalance = 22.0;
    @Builder.Default
    Double sickLeaveBalance = 10.0;

    @JsonIgnore
    String passwordResetToken;
    @JsonIgnore
    java.time.LocalDateTime passwordResetTokenExpiry;

    @ManyToMany(mappedBy = "membres")
    @JsonIgnore
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    @Builder.Default
    List<Equipe> equipes = new ArrayList<>();

    @OneToMany(mappedBy = "chef")
    @JsonIgnore
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    @Builder.Default
    List<Equipe> equipesGerees = new ArrayList<>();

    @ManyToMany(mappedBy = "membres")
    @JsonIgnore
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    @Builder.Default
    List<Tache> tachesAssignees = new ArrayList<>();

    @OneToMany(mappedBy = "utilisateur")
    @JsonIgnore
    List<Presence> presences;

    // Performance Management relationships
    @OneToMany(mappedBy = "evalue")
    @JsonIgnore
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    @Builder.Default
    List<Evaluation> evaluationsRecues = new ArrayList<>();

    @OneToMany(mappedBy = "evaluateur")
    @JsonIgnore
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    @Builder.Default
    List<Evaluation> evaluationsDonnees = new ArrayList<>();

    @OneToMany(mappedBy = "utilisateur")
    @JsonIgnore
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    @Builder.Default
    List<Objectif> objectifs = new ArrayList<>();

    // Hierarchical Organization Chart relationships
    @ManyToOne
    @JoinColumn(name = "supervisor_id")
    // @JsonIgnore - Removed to allow frontend to read hierarchy
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    @JsonIgnoreProperties({ "subordinates", "password", "roles", "equipes", "equipesGerees", "tachesAssignees",
            "evaluationsRecues", "evaluationsDonnees", "objectifs", "presences" })
    Utilisateur supervisor;

    @OneToMany(mappedBy = "supervisor", fetch = FetchType.EAGER)
    @JsonIgnore
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    @Builder.Default
    List<Utilisateur> subordinates = new ArrayList<>();

    // assing roles to authorities
    @Override
    @JsonIgnore
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority(type.name()));
    }

    @Override
    public String getPassword() {
        return password;
    }

    @Override
    @JsonIgnore
    public String getUsername() {
        return email;
    }

    @Override
    @JsonIgnore
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    @JsonIgnore
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    @JsonIgnore
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    @JsonIgnore
    public boolean isEnabled() {
        return this.status;
    }

    // Removed duplicate isEnabled

    public List<Equipe> getEquipes() {
        return equipes;
    }

    public void setEquipes(List<Equipe> equipes) {
        this.equipes = equipes;
    }

    // Manual Getters to fix build failure
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getNom() {
        return nom;
    }

    public void setNom(String nom) {
        this.nom = nom;
    }

    public String getPrenom() {
        return prenom;
    }

    public void setPrenom(String prenom) {
        this.prenom = prenom;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public TypeUser getType() {
        return type;
    }

    public void setType(TypeUser type) {
        this.type = type;
    }

    // Additional Manual Getters and Setters to fix build failure
    public void setPassword(String password) {
        this.password = password;
    }

    public String getPoste() {
        return Poste;
    }

    public void setPoste(String poste) {
        this.Poste = poste;
    }

    public boolean isStatus() {
        return status;
    }

    public void setStatus(boolean status) {
        this.status = status;
    }

    public String getDepartement() {
        return departement;
    }

    public void setDepartement(String departement) {
        this.departement = departement;
    }

    public Utilisateur getSupervisor() {
        return supervisor;
    }

    public void setSupervisor(Utilisateur supervisor) {
        this.supervisor = supervisor;
    }

    public List<Utilisateur> getSubordinates() {
        return subordinates;
    }

    public void setSubordinates(List<Utilisateur> subordinates) {
        this.subordinates = subordinates;
    }

    public String getProfileImage() {
        return profileImage;
    }

    public void setProfileImage(String profileImage) {
        this.profileImage = profileImage;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public LocalDate getDateNaissance() {
        return dateNaissance;
    }

    public void setDateNaissance(LocalDate dateNaissance) {
        this.dateNaissance = dateNaissance;
    }

    public LocalDate getDateEmbauche() {
        return dateEmbauche;
    }

    public void setDateEmbauche(LocalDate dateEmbauche) {
        this.dateEmbauche = dateEmbauche;
    }

    public Double getSalaire() {
        return salaire;
    }

    public void setSalaire(Double salaire) {
        this.salaire = salaire;
    }

    public Double getAnnualLeaveBalance() {
        return annualLeaveBalance;
    }

    public void setAnnualLeaveBalance(Double annualLeaveBalance) {
        this.annualLeaveBalance = annualLeaveBalance;
    }

    public Double getSickLeaveBalance() {
        return sickLeaveBalance;
    }

    public void setSickLeaveBalance(Double sickLeaveBalance) {
        this.sickLeaveBalance = sickLeaveBalance;
    }
}
