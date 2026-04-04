package com.mission.simeg.Entites;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class PerformanceObjective {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long id;

    String title;
    String goals;
    String kpi;
    String timing;
    Integer weighting;
    Integer employeeEvaluation;

    @Column(length = 1000)
    String employeeComment;

    @ManyToOne
    @JoinColumn(name = "evaluation_id")
    @com.fasterxml.jackson.annotation.JsonIgnore
    Evaluation evaluation;
}
