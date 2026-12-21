package com.mission.simeg.Entites;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.mission.simeg.Entites.Enum.PricingModel;
import com.mission.simeg.Entites.Enum.SupportRequestType;
import com.mission.simeg.Entites.Enum.TacheStatus;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.Set;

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
        @Column(length = 50)
        TacheStatus status;
        String priority;
        int progress;

        // Support Request fields
        @Enumerated(EnumType.STRING)
        SupportRequestType supportRequestType;

        @Builder.Default
        boolean isSupportRequest = false;

        // Financial Field
        @Column(columnDefinition = "double default 0")
        Double dailyRate; // Rate per Man Day (8h)

        @Column(columnDefinition = "double default 0")
        Double cost; // Total or fixed cost

        @Enumerated(EnumType.STRING)
        PricingModel pricingModel;

        @Column(columnDefinition = "boolean default false")
        Boolean billable;

        LocalDate dateDebut;
        LocalDate dateFin;

        @ManyToOne
        @JsonIgnoreProperties({ "password", "roles", "equipes", "equipesAsChef",
                        "equipesAsDirector", "taches", "presences" })
        @ToString.Exclude
        Utilisateur createdBy;

        @ManyToOne
        @JsonIgnoreProperties({ "taches", "equipes", "chef", "membres" })
        Projet projet;

        @ManyToOne
        @JsonIgnoreProperties({ "password", "roles", "equipes", "equipesAsChef",
                        "equipesAsDirector", "taches", "presences" })
        Utilisateur superviser;

        @Builder.Default
        @ManyToMany
        @JoinTable(name = "tache_membres", joinColumns = @JoinColumn(name = "tache_id"), inverseJoinColumns = @JoinColumn(name = "utilisateur_id"))
        @JsonIgnoreProperties({ "password", "roles", "equipes", "equipesAsChef",
                        "equipesAsDirector", "taches", "presences" })
        Set<Utilisateur> membres = new HashSet<>();

        @Builder.Default
        @ManyToMany
        @JoinTable(name = "tache_participants", joinColumns = @JoinColumn(name = "tache_id"), inverseJoinColumns = @JoinColumn(name = "utilisateur_id"))
        @JsonIgnoreProperties({ "password", "roles", "equipes", "equipesAsChef",
                        "equipesAsDirector", "taches", "presences" })
        Set<Utilisateur> participants = new HashSet<>();

        @Builder.Default
        @OneToMany(mappedBy = "tache", cascade = CascadeType.ALL, orphanRemoval = true)
        @JsonIgnoreProperties("tache")
        Set<SousTache> sousTaches = new HashSet<>();

        @Builder.Default
        @OneToMany(mappedBy = "tache", cascade = CascadeType.ALL)
        @JsonIgnoreProperties("tache")
        Set<Commentaire> commentaires = new HashSet<>();

        @Builder.Default
        @OneToMany(mappedBy = "tache", cascade = CascadeType.ALL)
        @JsonIgnoreProperties("tache")
        Set<TacheHistory> historique = new HashSet<>();

        @CreationTimestamp
        @Column(updatable = false)
        LocalDateTime createdAt;

        @UpdateTimestamp
        LocalDateTime updatedAt;
}
