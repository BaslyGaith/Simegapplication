package com.mission.simeg.Services;

import com.mission.simeg.Entites.Tache;
import com.mission.simeg.Entites.Utilisateur;
import com.mission.simeg.Entites.Enum.TacheStatus;
import com.mission.simeg.Repositories.TacheRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TaskDueDateNotificationService {

    private final TacheRepository tacheRepository;
    private final NotificationService notificationService;

    /**
     * Scheduled task that runs every day at 8:30 AM to check for tasks approaching
     * their due date.
     * Notifies assignees, team managers, directors, and admins when a task's due
     * date is within 24 hours.
     */
    @Scheduled(cron = "0 30 8 * * *") // Every day at 8:30 AM
    public void checkTasksDueWithin24Hours() {
        LocalDate today = LocalDate.now();
        LocalDate tomorrow = today.plusDays(1);

        // Find all tasks that are not completed and due within 24 hours
        List<Tache> allTasks = tacheRepository.findAll();

        for (Tache task : allTasks) {
            if (task.getDateFin() == null || task.getStatus() == null) {
                continue;
            }

            // Skip if task is already completed
            TacheStatus status = task.getStatus();
            if (status == TacheStatus.RESOLVED || status == TacheStatus.REJECTED) {
                continue;
            }

            // Check if due date is within 24 hours
            long daysUntilDue = ChronoUnit.DAYS.between(today, task.getDateFin());

            if (daysUntilDue <= 1 && daysUntilDue >= 0) {
                // Task is due within 24 hours or today
                notifyStakeholders(task, daysUntilDue);
            }
        }
    }

    private void notifyStakeholders(Tache task, long daysUntilDue) {
        String projectName = task.getProjet() != null ? task.getProjet().getProjectName() : "Unknown Project";
        String urgency = daysUntilDue == 0 ? "TODAY" : "TOMORROW";
        String message = "URGENT: Task '" + task.getNom() + "' in project '" + projectName + "' is due " + urgency
                + ". Please complete it as soon as possible.";

        // Notify assignees (membres) and their supervisors
        if (task.getMembres() != null && !task.getMembres().isEmpty()) {
            for (Utilisateur assignee : task.getMembres()) {
                // Notify Assignee
                notificationService.createNotification(assignee.getId(), message, "TASK");

                // Notify Supervisor
                String supervisorMessage = "URGENT: Task '" + task.getNom() + "' assigned to your team member "
                        + assignee.getPrenom() + " " + assignee.getNom() + " is due " + urgency + ".";
                notificationService.notifySupervisor(assignee, supervisorMessage, "TASK");
            }
        }

        // Notify team leaders if project has a team assigned
        if (task.getProjet() != null && task.getProjet().getTeam() != null) {
            var team = task.getProjet().getTeam();

            // Notify Project Manager (Chef)
            if (team.getChef() != null) {
                String managerMessage = "URGENT: Task '" + task.getNom() + "' in your team's project '" + projectName
                        + "' is due " + urgency + ".";
                notificationService.createNotification(team.getChef().getId(), managerMessage, "TASK");
            }

            // Director notification removed as per requirements
        }

        // Notify Admins
        String adminMessage = "Task '" + task.getNom() + "' in project '" + projectName + "' is due " + urgency + ".";
        notificationService.notifyAdmins(adminMessage, "TASK");
    }
}
