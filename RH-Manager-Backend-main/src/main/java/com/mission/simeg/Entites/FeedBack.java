package com.mission.simeg.Entites;

import com.mission.simeg.Entites.Enum.TypeFeedBack;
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
public class FeedBack {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long id;
    String libelle;
    LocalDate dateSoumission;
    String description;
    @Enumerated(EnumType.STRING)
    TypeFeedBack typeFeedBack;
    @ManyToOne
    Utilisateur utilisateurEmployeFeedBack;

    // Manual Getter/Setter
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getLibelle() {
        return libelle;
    }

    public void setLibelle(String libelle) {
        this.libelle = libelle;
    }

    public LocalDate getDateSoumission() {
        return dateSoumission;
    }

    public void setDateSoumission(LocalDate dateSoumission) {
        this.dateSoumission = dateSoumission;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public TypeFeedBack getTypeFeedBack() {
        return typeFeedBack;
    }

    public void setTypeFeedBack(TypeFeedBack typeFeedBack) {
        this.typeFeedBack = typeFeedBack;
    }

    public Utilisateur getUtilisateurEmployeFeedBack() {
        return utilisateurEmployeFeedBack;
    }

    public void setUtilisateurEmployeFeedBack(Utilisateur utilisateurEmployeFeedBack) {
        this.utilisateurEmployeFeedBack = utilisateurEmployeFeedBack;
    }
}
