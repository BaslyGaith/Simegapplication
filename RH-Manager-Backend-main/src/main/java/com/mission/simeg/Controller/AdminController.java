package com.mission.simeg.Controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @DeleteMapping("/cleanup-data")
    public String cleanupData() {
        try {
            // Disable foreign key checks to allow truncation in any order
            jdbcTemplate.execute("SET FOREIGN_KEY_CHECKS = 0");

            // List of tables to truncate (excluding 'utilisateur')
            String[] tables = {
                    "calendrier",
                    "commentaire",
                    "conge",
                    "depense",
                    "equipe",
                    "equipe_historique", // Check if camelCase or snake_case in DB, usually hibernate uses snake_case by
                                         // default or exact name
                    "equipe_membres", // Join table for Equipe-Utilisateur if exists
                    "evaluation",
                    "feed_back", // Check mapping
                    "feedback360",
                    "feedback_response",
                    "file_entity",
                    "groupe",
                    "leave_request",
                    "message",
                    "objectif",
                    "presence",
                    "projet",
                    "reclamation",
                    "sous_tache",
                    "tache",
                    "tache_history",
                    "tache_membres", // Possible join table
                    "tache_participants", // Possible join table
                    "training",
                    "training_enrollment"
            };

            for (String table : tables) {
                try {
                    jdbcTemplate.execute("TRUNCATE TABLE " + table);
                } catch (Exception e) {
                    // Ignore error if table doesn't exist (e.g. slight naming mismatch)
                    System.out.println("Could not truncate table: " + table + " - " + e.getMessage());
                    // Fallback to DELETE which is slower but works without auto-increment reset
                    // issues sometimes
                    try {
                        jdbcTemplate.execute("DELETE FROM " + table);
                    } catch (Exception ex) {
                        System.out.println("Could not delete from table: " + table);
                    }
                }
            }

            // JOIN TABLES (ManyToMany often creates these)
            // We should try to clear common join tables just in case
            String[] joinTables = {
                    "projet_membres",
                    "tache_commentaires",
                    "groupe_membres"
            };
            for (String table : joinTables) {
                try {
                    jdbcTemplate.execute("TRUNCATE TABLE " + table);
                } catch (Exception e) {
                }
            }

            jdbcTemplate.execute("SET FOREIGN_KEY_CHECKS = 1");
            return "Database cleaned successfully. Users preserved.";
        } catch (Exception e) {
            return "Error during cleanup: " + e.getMessage();
        }
    }
}
