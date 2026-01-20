package com.mission.simeg.Repositories;

import com.mission.simeg.Entites.Enum.ObjectifStatus;
import com.mission.simeg.Entites.Objectif;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ObjectifRepository extends JpaRepository<Objectif, Long> {

    List<Objectif> findByUtilisateurId(Long userId);

    List<Objectif> findByEquipeId(Long equipeId);

    List<Objectif> findByStatus(ObjectifStatus status);

    List<Objectif> findByUtilisateurIdAndStatus(Long userId, ObjectifStatus status);

    List<Objectif> findByEquipeIdOrderByDateFinAsc(Long equipeId);

    List<Objectif> findByUtilisateurIdOrderByDateFinAsc(Long userId);
}
