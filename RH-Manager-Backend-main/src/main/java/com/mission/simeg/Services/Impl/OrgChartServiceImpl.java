package com.mission.simeg.Services.Impl;

import com.mission.simeg.Entites.DTO.OrgChartNodeDTO;
import com.mission.simeg.Entites.Enum.TypeUser;
import com.mission.simeg.Entites.Utilisateur;
import com.mission.simeg.Repositories.UtilisateurRepository;
import com.mission.simeg.Services.OrgChartService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class OrgChartServiceImpl implements OrgChartService {

    private final UtilisateurRepository utilisateurRepository;
    private final com.mission.simeg.Repositories.FileRepository fileRepository;

    // Default Principal Director info
    private static final String DEFAULT_DIRECTOR_NOM = "ACHICH";
    private static final String DEFAULT_DIRECTOR_PRENOM = "Tarek";
    private static final String DEFAULT_DIRECTOR_EMAIL = "tarek.achich@rhmanager.com";
    private static final String DEFAULT_DIRECTOR_POSTE = "Principal Director";

    @Override
    @Transactional
    public Utilisateur getOrCreateRootDirector() {
        // 1. Try to find the designated Principal Director by email
        Utilisateur principalDirector = utilisateurRepository.findByEmail(DEFAULT_DIRECTOR_EMAIL)
                .orElse(null);

        if (principalDirector == null) {
            // Create default Principal Director if not exists
            log.info("Creating default Principal Director: {} {}", DEFAULT_DIRECTOR_PRENOM, DEFAULT_DIRECTOR_NOM);
            principalDirector = new Utilisateur();
            principalDirector.setNom(DEFAULT_DIRECTOR_NOM);
            principalDirector.setPrenom(DEFAULT_DIRECTOR_PRENOM);
            principalDirector.setEmail(DEFAULT_DIRECTOR_EMAIL);
            principalDirector.setPoste(DEFAULT_DIRECTOR_POSTE);
            principalDirector.setType(TypeUser.DIRECTOR);
            principalDirector.setStatus(true);
            principalDirector.setPassword("director123");
            principalDirector = utilisateurRepository.save(principalDirector);
        }

        // Ensure he is root
        if (principalDirector.getSupervisor() != null) {
            principalDirector.setSupervisor(null);
            principalDirector = utilisateurRepository.save(principalDirector);
        }

        // 2. Reassign any other "root" directors (like Khaled) to Principal Director
        // This ensures they are not "lost" or competing for root
        List<Utilisateur> directors = utilisateurRepository.findByType(TypeUser.DIRECTOR);
        for (Utilisateur d : directors) {
            if (d.getSupervisor() == null && !d.getId().equals(principalDirector.getId())) {
                d.setSupervisor(principalDirector);
                utilisateurRepository.save(d);
                log.info("Reassigned existing director {} {} to Principal Director", d.getPrenom(), d.getNom());
            }
        }

        return principalDirector;
    }

    @Override
    public OrgChartNodeDTO getFullOrgTree() {
        Utilisateur root = getOrCreateRootDirector();
        return convertToDTO(root, true);
    }

    @Override
    public OrgChartNodeDTO getNodeWithSubordinates(Long userId) {
        Utilisateur user = utilisateurRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
        return convertToDTO(user, true);
    }

    @Override
    @Transactional
    public Utilisateur assignToSupervisor(Long userId, Long supervisorId) {
        Utilisateur user = utilisateurRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));

        Utilisateur supervisor = utilisateurRepository.findById(supervisorId)
                .orElseThrow(() -> new RuntimeException("Supervisor not found with id: " + supervisorId));

        // Prevent circular references
        if (isDescendant(supervisor, user)) {
            throw new RuntimeException("Cannot assign: would create circular reference");
        }

        // Prevent adding inactive users to org chart
        if (!user.isStatus()) {
            throw new RuntimeException("Cannot add inactive user to organization chart");
        }

        user.setSupervisor(supervisor);
        log.info("Assigned {} {} to supervisor {} {}",
                user.getPrenom(), user.getNom(),
                supervisor.getPrenom(), supervisor.getNom());

        return utilisateurRepository.save(user);
    }

    @Override
    @Transactional
    public Utilisateur removeFromSupervisor(Long userId) {
        Utilisateur user = utilisateurRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));

        // Don't allow removing the root director from hierarchy
        if (user.getType() == TypeUser.DIRECTOR && user.getSupervisor() == null) {
            throw new RuntimeException("Cannot remove root director from hierarchy");
        }

        user.setSupervisor(null);
        log.info("Removed {} {} from supervisor", user.getPrenom(), user.getNom());

        return utilisateurRepository.save(user);
    }

    @Override
    public List<OrgChartNodeDTO> getUnassignedUsers() {
        // Get ALL users without supervisor
        List<Utilisateur> unassigned = utilisateurRepository.findBySupervisorIsNull();

        // Exclude the Principal Director (Root) and Inactive Users
        return unassigned.stream()
                .filter(u -> !u.getEmail().equals(DEFAULT_DIRECTOR_EMAIL))
                .filter(Utilisateur::isStatus) // Only show ACTIVE users
                .map(u -> convertToDTO(u, false))
                .collect(Collectors.toList());
    }

    @Override
    public List<OrgChartNodeDTO> getHierarchyPath(Long userId) {
        List<OrgChartNodeDTO> path = new ArrayList<>();

        Utilisateur current = utilisateurRepository.findById(userId).orElse(null);
        while (current != null) {
            path.add(convertToDTO(current, false));
            current = current.getSupervisor();
        }

        Collections.reverse(path); // Root first
        return path;
    }

    @Override
    public OrgChartNodeDTO convertToDTO(Utilisateur user, boolean includeSubordinates) {
        if (user == null)
            return null;

        List<Utilisateur> subs = utilisateurRepository.findBySupervisorId(user.getId());

        OrgChartNodeDTO.OrgChartNodeDTOBuilder builder = OrgChartNodeDTO.builder()
                .id(user.getId())
                .nom(user.getNom())
                .prenom(user.getPrenom())
                .poste(user.getPoste())
                .type(user.getType())
                .email(user.getEmail())
                .departement(user.getDepartement()) // Map Department
                .status(user.isStatus()) // Map Status
                .supervisorId(user.getSupervisor() != null ? user.getSupervisor().getId() : null)
                .subordinateCount(subs.size());

        // Handle Profile Image Logic
        if (user.getProfileImage() != null && !user.getProfileImage().isEmpty()) {
            builder.profileImage(user.getProfileImage());
        } else {
            // Check if user has an uploaded file
            boolean hasFile = fileRepository.findByUserId(user.getId()).isPresent();
            if (hasFile) {
                // Construct download URL
                // Note: In a real prod env, use a property for base URL
                String downloadUrl = "http://localhost:8082/api/utilisateur/downloadFile/" + user.getId();
                builder.profileImage(downloadUrl);
            } else {
                builder.profileImage(null);
            }
        }

        OrgChartNodeDTO dto = builder.build();

        if (includeSubordinates && !subs.isEmpty()) {
            dto.setSubordinates(subs.stream()
                    .map(s -> convertToDTO(s, true))
                    .collect(Collectors.toList()));
        }

        return dto;
    }

    /**
     * Check if potentialDescendant is a descendant of potentialAncestor
     * Used to prevent circular references
     */
    private boolean isDescendant(Utilisateur potentialDescendant, Utilisateur potentialAncestor) {
        if (potentialDescendant == null || potentialAncestor == null) {
            return false;
        }

        Utilisateur current = potentialDescendant;
        while (current != null) {
            if (current.getId().equals(potentialAncestor.getId())) {
                return true;
            }
            current = current.getSupervisor();
        }
        return false;
    }
}
