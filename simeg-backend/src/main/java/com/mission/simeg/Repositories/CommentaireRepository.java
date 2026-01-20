package com.mission.simeg.Repositories;

import com.mission.simeg.Entites.Commentaire;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CommentaireRepository extends JpaRepository<Commentaire, Long> {
    List<Commentaire> findByTacheIdOrderByCreatedAtDesc(Long tacheId);
}
