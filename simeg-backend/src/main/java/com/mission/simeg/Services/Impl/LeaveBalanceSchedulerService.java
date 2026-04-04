package com.mission.simeg.Services.Impl;

import com.mission.simeg.Entites.Utilisateur;
import com.mission.simeg.Entites.Enum.LeaveType;
import com.mission.simeg.Entites.LeaveRequest;
import com.mission.simeg.Entites.Enum.LeaveRequestStatus;
import com.mission.simeg.Repositories.LeaveRequestRepository;
import com.mission.simeg.Repositories.UtilisateurRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class LeaveBalanceSchedulerService implements org.springframework.boot.ApplicationRunner {

    private final UtilisateurRepository utilisateurRepository;
    private final LeaveRequestRepository leaveRequestRepository;

    @Override
    @Transactional
    public void run(org.springframework.boot.ApplicationArguments args) throws Exception {
        initializeBalances();
    }

    /**
     * Runs on the 1st of every month at midnight.
     * Adds 1.83 days to the annual leave balance of every active user.
     */
    @Scheduled(cron = "0 0 0 1 * ?")
    @Transactional
    @org.springframework.cache.annotation.CacheEvict(value = { "users", "users_list", "org_chart" }, allEntries = true)
    public void addMonthlyLeaveAccrual() {
        log.info("Starting monthly leave accrual...");
        List<Utilisateur> activeUsers = utilisateurRepository.findAll().stream()
                .filter(Utilisateur::isStatus)
                .toList();

        for (Utilisateur user : activeUsers) {
            double currentBalance = user.getAnnualLeaveBalance() != null ? user.getAnnualLeaveBalance() : 0.0;
            double newBalance = Math.min(22.0, currentBalance + 1.83);
            user.setAnnualLeaveBalance(newBalance);
        }
        utilisateurRepository.saveAll(activeUsers);
        log.info("Monthly leave accrual completed for {} users.", activeUsers.size());
    }

    /**
     * Runs on the 1st of January every year at midnight.
     * Resets sick leave balance to 10 days.
     */
    @Scheduled(cron = "0 0 0 1 1 ?")
    @Transactional
    @org.springframework.cache.annotation.CacheEvict(value = { "users", "users_list", "org_chart" }, allEntries = true)
    public void resetYearlyBalances() {
        log.info("Starting yearly leave balance reset...");
        List<Utilisateur> allUsers = utilisateurRepository.findAll();

        for (Utilisateur user : allUsers) {
            user.setSickLeaveBalance(10.0);
            user.setAnnualLeaveBalance(1.83); // Reset to Jan month accrual
        }
        utilisateurRepository.saveAll(allUsers);
        log.info("Yearly leave balance reset completed.");
    }

    /**
     * Initialize/Sync balances based on monthly accrual minus taken days.
     */
    @Transactional
    @org.springframework.cache.annotation.CacheEvict(value = { "users", "users_list", "org_chart" }, allEntries = true)
    public void initializeBalances() {
        log.info(">>> [DEBUG] Starting leave balance sync...");
        List<Utilisateur> users = utilisateurRepository.findAll();
        LocalDate now = LocalDate.now();
        int currentMonth = now.getMonthValue(); // 2 for February
        int currentYear = now.getYear();
        double accrualRate = 1.83;
        double totalAccruedSoFar = currentMonth * accrualRate;

        List<LeaveRequest> allApprovedLeaves = leaveRequestRepository.findByStatus(LeaveRequestStatus.APPROVED);

        StringBuilder debugLog = new StringBuilder();
        debugLog.append("Leave Balance Sync Log - ").append(now).append("\n");
        debugLog.append("Accrued so far: ").append(totalAccruedSoFar).append(" (").append(currentMonth)
                .append(" months)\n\n");

        for (Utilisateur user : users) {
            final String userEmail = user.getEmail();

            // Calculate taken annual leave days for THIS YEAR (2026)
            double takenAnnual = allApprovedLeaves.stream()
                    .filter(lr -> lr.getRequester() != null && userEmail.equalsIgnoreCase(lr.getRequester().getEmail()))
                    .filter(lr -> lr.getLeaveType() == LeaveType.ANNUAL)
                    .filter(lr -> lr.getStartDate() != null && lr.getStartDate().getYear() == currentYear)
                    .mapToDouble(LeaveRequest::getTotalDays)
                    .sum();

            // Calculate taken sick leave days for THIS YEAR
            double takenSick = allApprovedLeaves.stream()
                    .filter(lr -> lr.getRequester() != null && userEmail.equalsIgnoreCase(lr.getRequester().getEmail()))
                    .filter(lr -> lr.getLeaveType() == LeaveType.SICK)
                    .filter(lr -> lr.getStartDate() != null && lr.getStartDate().getYear() == currentYear)
                    .mapToDouble(LeaveRequest::getTotalDays)
                    .sum();

            double newAnnualBalance = Math.round((totalAccruedSoFar - takenAnnual) * 100.0) / 100.0;
            double newSickBalance = Math.round((10.0 - takenSick) * 100.0) / 100.0;

            user.setAnnualLeaveBalance(newAnnualBalance);
            user.setSickLeaveBalance(newSickBalance);

            debugLog.append("User: ").append(userEmail)
                    .append(" | Taken Annual: ").append(takenAnnual)
                    .append(" | New Balance: ").append(newAnnualBalance).append("\n");
        }

        utilisateurRepository.saveAll(users);

        try {
            java.nio.file.Files.writeString(java.nio.file.Paths.get("debug_leave_sync.txt"), debugLog.toString());
        } catch (Exception e) {
            log.error("Failed to write debug log: {}", e.getMessage());
        }

        log.info(">>> [DEBUG] Leave balance sync completed. See debug_leave_sync.txt");
    }
}
