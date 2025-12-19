package com.mission.simeg.Repositories;

import com.mission.simeg.Entites.Conge;
import com.mission.simeg.Entites.Reclamation;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReclamationRepository extends JpaRepository<Reclamation, Long> {
}
