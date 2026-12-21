package com.mission.simeg.config;

import com.mission.simeg.Entites.Enum.TypeUser;
import com.mission.simeg.Entites.Utilisateur;
import com.mission.simeg.Repositories.UtilisateurRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UtilisateurRepository utilisateurRepository;
    private final com.mission.simeg.Repositories.EquipeRepository equipeRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        System.out.println("--- LISTING USERS ---");
        utilisateurRepository.findAll().forEach(u -> System.out
                .println("ID: " + u.getId() + " | " + u.getPrenom() + " " + u.getNom() + " (" + u.getEmail() + ")"));
        System.out.println("---------------------");

        Utilisateur admin = null;
        if (utilisateurRepository.findByEmail("vermeghelp@gmail.com").isEmpty()) {
            admin = new Utilisateur();
            admin.setNom("Admin");
            admin.setPrenom("Support");
            admin.setEmail("vermeghelp@gmail.com");
            admin.setPassword(passwordEncoder.encode("vermeghelp@26"));
            admin.setType(TypeUser.ADMINISTRATEUR);
            admin.setPoste("Administrator");
            admin.setStatus(true);

            admin = utilisateurRepository.save(admin);
            System.out.println("Default Admin created: vermeghelp@gmail.com");
        } else {
            admin = utilisateurRepository.findByEmail("vermeghelp@gmail.com").get();
            admin.setPassword(passwordEncoder.encode("vermeghelp@26"));
            utilisateurRepository.save(admin);
            System.out.println("Admin account already exists. Password reset to: vermeghelp@26");
        }
    }

    private void createUserIfNotFound(String email, String nom, String prenom, String password, TypeUser type,
            String poste) {
        if (utilisateurRepository.findByEmail(email).isEmpty()) {
            Utilisateur user = new Utilisateur();
            user.setNom(nom);
            user.setPrenom(prenom);
            user.setEmail(email);
            user.setPassword(passwordEncoder.encode(password));
            user.setType(type);
            user.setPoste(poste);
            user.setStatus(true);
            utilisateurRepository.save(user);
            System.out.println("Created test user: " + email);
        }
    }

    private void createTeamIfNotFound(String teamName, Utilisateur director, Utilisateur manager) {
        if (equipeRepository.findByNom(teamName) == null) {
            com.mission.simeg.Entites.Equipe team = new com.mission.simeg.Entites.Equipe();
            team.setNom(teamName);
            // Description is same as name (stored in domaine as description field is
            // missing)
            team.setDomaine(teamName);
            team.setStatus(com.mission.simeg.Entites.Enum.EquipeStatus.ACTIVE);
            team.setCreationDate(java.time.LocalDate.now());

            // "director is the vermeghelp administartor" -> director field = vermeghelp
            // (admin)
            team.setDirector(director);

            // "manager is the directorprincipal" -> chef field = directorprincipal
            // (manager/globalDirector)
            team.setChef(manager);

            equipeRepository.save(team);
            System.out.println("Team created: " + teamName);
        }
    }
}
