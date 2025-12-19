package com.mission.simeg.Repositories;

import com.mission.simeg.Entites.Groupe;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface GroupeRepository extends JpaRepository<Groupe, Long> {
    List<Groupe> findByEquipeId(Long equipeId);

    List<Groupe> findByNomContaining(String nom);
}
