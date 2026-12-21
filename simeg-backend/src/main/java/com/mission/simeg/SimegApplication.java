package com.mission.simeg;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class SimegApplication implements org.springframework.boot.CommandLineRunner {

    @org.springframework.beans.factory.annotation.Autowired
    private org.springframework.jdbc.core.JdbcTemplate jdbcTemplate;

    public static void main(String[] args) {
        SpringApplication.run(SimegApplication.class, args);
    }

    @Override
    public void run(String... args) throws Exception {
        System.out.println(">>> [AUTO-REPAIR] Checking evaluation table schema...");
        try {
            // Force status and type to be VARCHAR(50) to avoid common MySQL Enum truncation
            // issues
            // We use IF EXISTS check or just broad alter depending on the DB support (MySQL
            // supports plain ALTER)
            jdbcTemplate.execute("ALTER TABLE evaluation MODIFY COLUMN status VARCHAR(50)");
            jdbcTemplate.execute("ALTER TABLE evaluation MODIFY COLUMN type VARCHAR(50)");
            jdbcTemplate.execute("ALTER TABLE equipe MODIFY COLUMN status VARCHAR(50)");
            System.out.println(">>> [AUTO-REPAIR] Schema updated successfully (Evaluation & Equipe).");
        } catch (Exception e) {
            System.out.println(">>> [AUTO-REPAIR] Note: Schema update skipped (already correct or table missing). "
                    + e.getMessage());
        }
    }
}
