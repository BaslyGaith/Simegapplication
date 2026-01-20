package com.mission.simeg.Repositories;

import com.mission.simeg.Entites.Enum.EvaluationStatus;
import com.mission.simeg.Entites.Evaluation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EvaluationRepository extends JpaRepository<Evaluation, Long> {

    @Query("SELECT e FROM Evaluation e LEFT JOIN FETCH e.evalue LEFT JOIN FETCH e.evaluateur")
    List<Evaluation> findAll();

    List<Evaluation> findByEvalueId(Long userId);

    List<Evaluation> findByEvaluateurId(Long evaluateurId);

    List<Evaluation> findByEquipeId(Long equipeId);

    List<Evaluation> findByStatus(EvaluationStatus status);

    List<Evaluation> findByEvalueIdAndStatus(Long userId, EvaluationStatus status);

    List<Evaluation> findByEquipeIdOrderByDateEvaluationDesc(Long equipeId);
}
