package com.mission.simeg.Scheduler;

import com.mission.simeg.Entites.Projet;
import com.mission.simeg.Repositories.ProjetRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class ProjectScheduler {

    private final ProjetRepository projetRepository;
    private final com.mission.simeg.Services.NotificationService notificationService;

    @Scheduled(cron = "0 0 9 * * *") // Runs every day at 9 AM
    @org.springframework.transaction.annotation.Transactional
    public void checkProjectDeadlines() {
        List<Projet> projects = projetRepository.findAllWithTaches();

        java.time.LocalDate today = java.time.LocalDate.now();
        for (Projet project : projects) {
            // Check if end date is strictly before today
            if (project.getEndDate() != null && project.getEndDate().isBefore(today)) {

                String status = project.getStatus() != null ? project.getStatus().toUpperCase() : "";

                // Skip if already completed/closed
                if ("CLOSED".equals(status)) {
                    continue;
                }

                // Check for incomplete tasks
                boolean hasPendingTasks = false;
                List<com.mission.simeg.Entites.Tache> pendingTasks = new java.util.ArrayList<>();

                if (project.getTaches() != null) {
                    for (com.mission.simeg.Entites.Tache t : project.getTaches()) {
                        com.mission.simeg.Entites.Enum.TacheStatus ts = t.getStatus();
                        if (ts != com.mission.simeg.Entites.Enum.TacheStatus.RESOLVED &&
                                ts != com.mission.simeg.Entites.Enum.TacheStatus.REJECTED) {
                            hasPendingTasks = true;
                            pendingTasks.add(t);
                        }
                    }
                }

                if (!hasPendingTasks) {
                    // Auto-complete project
                    project.setStatus("CLOSED");
                    projetRepository.save(project);
                    System.out.println("Project " + project.getProjectName() + " has been auto-completed.");

                    notificationService.notifyAdmins(
                            "Project '" + project.getProjectName()
                                    + "' has been auto-completed as it reached the deadline with no pending tasks.",
                            "PROJECT");
                } else {
                    // Notify Stakeholders about Overdue Project with Pending Tasks
                    String items = pendingTasks.size() > 3 ? pendingTasks.size() + " tasks"
                            : pendingTasks.stream().map(com.mission.simeg.Entites.Tache::getNom)
                                    .collect(java.util.stream.Collectors.joining(", "));
                    String msg = "URGENT: Project '" + project.getProjectName() + "' is overdue but has "
                            + pendingTasks.size() + " pending tasks (" + items + ").";

                    // Notify Admins
                    notificationService.notifyAdmins(msg, "PROJECT");

                    if (project.getTeam() != null) {
                        // Notify Director
                        if (project.getTeam().getDirector() != null) {
                            notificationService.createNotification(project.getTeam().getDirector().getId(), msg,
                                    "PROJECT");
                        }
                        // Notify Chef (Manager)
                        if (project.getTeam().getChef() != null) {
                            notificationService.createNotification(project.getTeam().getChef().getId(), msg, "PROJECT");
                        }
                    }

                    // Notify Assignees of pending tasks
                    for (com.mission.simeg.Entites.Tache t : pendingTasks) {
                        if (t.getMembres() != null) {
                            for (com.mission.simeg.Entites.Utilisateur u : t.getMembres()) {
                                notificationService.createNotification(u.getId(),
                                        "OVERDUE: Your task '" + t.getNom() + "' in project '"
                                                + project.getProjectName() + "' is preventing project completion.",
                                        "TASK");
                            }
                        }
                    }
                }
            }
        }
    }
}
