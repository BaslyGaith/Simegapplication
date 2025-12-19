package com.mission.simeg.Entites;

import com.mission.simeg.Entites.Enum.TypeHistoriqueProjet;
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
public class ProjetHistorique {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    long id;

    @Enumerated(EnumType.STRING)
    @Column(name = "type", columnDefinition = "VARCHAR(50)")
    TypeHistoriqueProjet type;

    @Column(name = "action", columnDefinition = "TEXT")
    String action;

    @Column(name = "date")
    Date date;

    @Column(name = "acteur", columnDefinition = "VARCHAR(100)")
    String acteur;

    @ManyToOne
    @JoinColumn(name = "projet_id")
    Projet projet;
}
