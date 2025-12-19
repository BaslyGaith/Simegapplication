package com.mission.simeg.Entites;

import com.mission.simeg.Entites.Enum.TypeHistoriqueEquipe;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.util.Date;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@ToString
@EqualsAndHashCode
@FieldDefaults(level = AccessLevel.PRIVATE)
public class EquipeHistorique {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    long id;
    TypeHistoriqueEquipe type;
    String action;
    Date date;
    String acteur;

    @ManyToOne
    Equipe equipe;

    // Manual Getters and Setters
    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
    }

    public TypeHistoriqueEquipe getType() {
        return type;
    }

    public void setType(TypeHistoriqueEquipe type) {
        this.type = type;
    }

    public String getAction() {
        return action;
    }

    public void setAction(String action) {
        this.action = action;
    }

    public Date getDate() {
        return date;
    }

    public void setDate(Date date) {
        this.date = date;
    }

    public String getActeur() {
        return acteur;
    }

    public void setActeur(String acteur) {
        this.acteur = acteur;
    }

    public Equipe getEquipe() {
        return equipe;
    }

    public void setEquipe(Equipe equipe) {
        this.equipe = equipe;
    }
}
