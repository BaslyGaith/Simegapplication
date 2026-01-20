package com.mission.simeg.Services.Impl;

import com.mission.simeg.Entites.Utilisateur;
import com.mission.simeg.Repositories.UtilisateurRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class LeaveBalanceSchedulerService {

    private final UtilisateurRepository utilisateurRepository;

    /**
     * Runs on the 1st of every month at midnight.
     * Adds 1.83 days to the annual leave balance of every active user.
     * Capped at 22 days per year (simplified logic: if it's the start of the year,
     * we reset or just let it accrue).
     */
    @Scheduled(cron = "0 0 0 1 * ?")
    @Transactional
    public void addMonthlyLeaveAccrual() {
        log.info("Starting monthly leave accrual...");
        List<Utilisateur> activeUsers = utilisateurRepository.findAll().stream()
                .filter(Utilisateur::isStatus)
                .toList();

        for (Utilisateur user : activeUsers) {
            double currentBalance = user.getAnnualLeaveBalance() != null ? user.getAnnualLeaveBalance() : 0.0;
            // Incremental accrual: 1.83 per month approx. 22 per year
            double newBalance = Math.min(22.0, currentBalance + 1.83);
            user.setAnnualLeaveBalance(newBalance);
        }
        utilisateurRepository.saveAll(activeUsers);
        log.info("Monthly leave accrual completed for {} users.", activeUsers.size());
    }

    /**
     * Runs on the 1st of January every year at midnight.
     * Resets sick leave balance to 10 days.
     * Optionally resets or caps annual leave balance.
     */
    @Scheduled(cron = "0 0 0 1 1 ?")
    @Transactional
    public void resetYearlyBalances() {
        log.info("Starting yearly leave balance reset...");
        List<Utilisateur> allUsers = utilisateurRepository.findAll();

        for (Utilisateur user : allUsers) {
            // Sick leave resets to 10 every year
            user.setSickLeaveBalance(10.0);

            // For Annual leave, the user said "max 22 every years".
            // If they didn't use it, it might carry over or reset.
            // Given "re next year", I'll reset it to 0 and let it accrue,
            // OR set it to 1.83 for January.
            // Let's set it to 1.83 for January (first accrual of the year).
            user.setAnnualLeaveBalance(1.83);
        }
        utilisateurRepository.saveAll(allUsers);
        log.info("Yearly leave balance reset completed.");
    }

    /**
     * Initialize balances for existing users if they are null.
     * Runs once on application startup.
     */
    @jakarta.annotation.PostConstruct
    @Transactional
    public void initializeBalances() {
        List<Utilisateur> users = utilisateurRepository.findAll();
        boolean updated = false;
        for (Utilisateur user : users) {
            if (user.getAnnualLeaveBalance() == null) {
                user.setAnnualLeaveBalance(22.0);
                updated = true;
            }
            if (user.getSickLeaveBalance() == null) {
                user.setSickLeaveBalance(10.0);
                updated = true;
            }
        }
        if (updated) {
            utilisateurRepository.saveAll(users);
            log.info("Initialized leave balances for existing users.");
        }
    }
}
