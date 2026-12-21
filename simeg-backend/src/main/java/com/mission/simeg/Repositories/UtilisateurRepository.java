package com.mission.simeg.Repositories;

import com.mission.simeg.Entites.Utilisateur;
import com.mission.simeg.Entites.Enum.TypeUser;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UtilisateurRepository extends JpaRepository<Utilisateur, Long> {
    Optional<Utilisateur> findByEmail(String email);

    Optional<Utilisateur> findByPasswordResetToken(String token);

    // Find users by role type
    List<Utilisateur> findByType(TypeUser type);

    // Org Chart queries
    List<Utilisateur> findBySupervisorIsNull();

    List<Utilisateur> findBySupervisorId(Long supervisorId);

    Optional<Utilisateur> findFirstByTypeAndSupervisorIsNull(TypeUser type);

    // Find users not assigned to anyone (for adding to org chart)
    List<Utilisateur> findBySupervisorIsNullAndTypeNot(TypeUser type);
}
