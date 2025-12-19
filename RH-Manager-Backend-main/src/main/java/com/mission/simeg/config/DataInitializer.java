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

        Utilisateur globalDirector = null;
        if (utilisateurRepository.findByEmail("diectorprincipal@gmail.com").isEmpty()) {
            globalDirector = new Utilisateur();
            globalDirector.setNom("Director");
            globalDirector.setPrenom("Principal");
            globalDirector.setEmail("diectorprincipal@gmail.com");
            globalDirector.setPassword(passwordEncoder.encode("director@26"));
            globalDirector.setType(TypeUser.ADMINISTRATEUR);
            globalDirector.setPoste("Global Director");
            globalDirector.setStatus(true);

            globalDirector = utilisateurRepository.save(globalDirector);
            System.out.println("Global Director created: diectorprincipal@gmail.com");
        } else {
            globalDirector = utilisateurRepository.findByEmail("diectorprincipal@gmail.com").get();
        }

        // Create Default Teams
        createTeamIfNotFound("IT Support Team", admin, globalDirector);
        createTeamIfNotFound("Administrators Team", admin, globalDirector);
        createTeamIfNotFound("RH Team", admin, globalDirector);

        // Add additional test users to ensure login works after restart
        createUserIfNotFound("kktata@gmail.com", "Tata", "KK", "kktata@26", TypeUser.MANAGER, "Manager");
        createUserIfNotFound("ilabidi@vermeg.com", "Labidi", "Imen", "imen@26", TypeUser.MANAGER, "Manager");
        createUserIfNotFound("tachich@vermeg.com", "Achich", "Tarek", "tachich@26", TypeUser.EMPLOYE,
                "Software Engineer");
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
            team.setStatus("Activated");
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
