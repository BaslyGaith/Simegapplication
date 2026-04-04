package com.mission.simeg;

import com.mission.simeg.Repositories.UtilisateurRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class UserListRunner implements CommandLineRunner {
    private final UtilisateurRepository utilisateurRepository;

    public UserListRunner(UtilisateurRepository utilisateurRepository) {
        this.utilisateurRepository = utilisateurRepository;
    }

    @Override
    public void run(String... args) throws Exception {
        System.out.println("USER_LIST_START");
        utilisateurRepository.findAll().forEach(user -> {
            System.out.println(user.getEmail() + " | " + user.getType() + " | " + user.getNom() + " " + user.getPrenom());
        });
        System.out.println("USER_LIST_END");
    }
}
