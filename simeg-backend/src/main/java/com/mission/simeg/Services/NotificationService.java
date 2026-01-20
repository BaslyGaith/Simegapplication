package com.mission.simeg.Services;

import com.mission.simeg.Entites.Notification;
import com.mission.simeg.Entites.Utilisateur;
import com.mission.simeg.Repositories.NotificationRepository;
import com.mission.simeg.Repositories.UtilisateurRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Date;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final com.mission.simeg.Repositories.NotificationSettingsRepository notificationSettingsRepository;
    // Inject WebSocket template if present, or keep as is if handled elsewhere

    public void createNotification(Long userId, String message, String type) {
        System.out.println("DEBUG: Processing notification for user: " + userId + " Type: " + type);

        // 1. Check Preferences
        if (!isNotificationEnabled(userId, type)) {
            System.out.println("DEBUG: Notification suppressed by user preference.");
            return;
        }

        // 2. Check for Duplicates (Spam Prevention)
        // Check if identical notification exists in last 2 minutes
        Date timeWindow = new Date(System.currentTimeMillis() - (2 * 60 * 1000));
        List<Notification> duplicates = notificationRepository.findByUserIdAndMessageAndCreatedAtAfter(userId, message,
                timeWindow);

        if (!duplicates.isEmpty()) {
            System.out.println("DEBUG: Duplicate notification suppressed (Spam Prevention).");
            return;
        }

        Utilisateur user = utilisateurRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Notification notification = Notification.builder()
                .user(user)
                .message(message)
                .type(type)
                .createdAt(new Date())
                .isRead(false)
                .build();

        notificationRepository.save(notification);
        System.out.println("DEBUG: Notification saved with ID: " + notification.getId());
    }

    private boolean isNotificationEnabled(Long userId, String type) {
        System.out.println("DEBUG: Checking notification settings for user: " + userId + ", type: " + type);
        com.mission.simeg.Entites.NotificationSettings settings = notificationSettingsRepository
                .findByUserId(userId)
                .orElseGet(() -> {
                    System.out.println("DEBUG: No settings found for user " + userId + ". Creating defaults.");
                    return createDefaultSettings(userId);
                });

        System.out.println("DEBUG: Settings loaded for user " + userId + " [ID=" + settings.getId() + "]: " +
                "Task=" + settings.isTaskNotificationsEnabled() +
                ", Project=" + settings.isProjectNotificationsEnabled() +
                ", Team=" + settings.isTeamNotificationsEnabled());

        // Master switch (if you had one, but we check specific types)

        if ("TASK".equalsIgnoreCase(type)) {
            return settings.isTaskNotificationsEnabled();
        } else if ("PROJECT".equalsIgnoreCase(type)) {
            return settings.isProjectNotificationsEnabled();
        } else if ("TEAM".equalsIgnoreCase(type)) {
            return settings.isTeamNotificationsEnabled();
        }

        return true; // Default enable for system/other types
    }

    private com.mission.simeg.Entites.NotificationSettings createDefaultSettings(Long userId) {
        Utilisateur user = utilisateurRepository.findById(userId).orElseThrow();
        com.mission.simeg.Entites.NotificationSettings settings = com.mission.simeg.Entites.NotificationSettings
                .builder()
                .user(user)
                .emailNotificationsEnabled(true)
                .pushNotificationsEnabled(true)
                .taskNotificationsEnabled(true)
                .projectNotificationsEnabled(true)
                .teamNotificationsEnabled(true)
                .build();
        return notificationSettingsRepository.save(settings);
    }

    public com.mission.simeg.DTO.NotificationSettingsDTO getSettings(Long userId) {
        com.mission.simeg.Entites.NotificationSettings settings = notificationSettingsRepository
                .findByUserId(userId)
                .orElseGet(() -> createDefaultSettings(userId));

        return com.mission.simeg.DTO.NotificationSettingsDTO.builder()
                .emailNotificationsEnabled(settings.isEmailNotificationsEnabled())
                .pushNotificationsEnabled(settings.isPushNotificationsEnabled())
                .taskNotificationsEnabled(settings.isTaskNotificationsEnabled())
                .projectNotificationsEnabled(settings.isProjectNotificationsEnabled())
                .teamNotificationsEnabled(settings.isTeamNotificationsEnabled())
                .build();
    }

    public void updateSettings(Long userId, com.mission.simeg.DTO.NotificationSettingsDTO dto) {
        System.out.println("DEBUG: Updating settings for user " + userId + ". Incoming DTO: " + dto);
        com.mission.simeg.Entites.NotificationSettings settings = notificationSettingsRepository
                .findByUserId(userId)
                .orElseGet(() -> createDefaultSettings(userId));

        settings.setEmailNotificationsEnabled(dto.isEmailNotificationsEnabled());
        settings.setPushNotificationsEnabled(dto.isPushNotificationsEnabled());
        settings.setTaskNotificationsEnabled(dto.isTaskNotificationsEnabled());
        settings.setProjectNotificationsEnabled(dto.isProjectNotificationsEnabled());
        settings.setTeamNotificationsEnabled(dto.isTeamNotificationsEnabled());

        com.mission.simeg.Entites.NotificationSettings saved = notificationSettingsRepository.save(settings);
        System.out.println(
                "DEBUG: Settings saved for user " + userId + ". Task Enabled: " + saved.isTaskNotificationsEnabled());
    }

    public List<Notification> getUserNotifications(Long userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public void markAsRead(Long notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Notification not found"));
        notification.setRead(true);
        notificationRepository.save(notification);
    }

    public void notifyAdmins(String message, String type) {
        List<Utilisateur> admins = utilisateurRepository
                .findByType(com.mission.simeg.Entites.Enum.TypeUser.ADMINISTRATEUR);
        for (Utilisateur admin : admins) {
            createNotification(admin.getId(), message, type);
        }
    }

    public void notifyFinancials(String message, String type) {
        List<Utilisateur> financialUsers = utilisateurRepository
                .findByType(com.mission.simeg.Entites.Enum.TypeUser.FINANCIAL);
        for (Utilisateur user : financialUsers) {
            createNotification(user.getId(), message, type);
        }
    }

    public void notifyRH(String message, String type) {
        List<Utilisateur> rhUsers = utilisateurRepository
                .findByType(com.mission.simeg.Entites.Enum.TypeUser.RH);
        for (Utilisateur user : rhUsers) {
            createNotification(user.getId(), message, type);
        }
    }

    public void notifySupervisor(Utilisateur originUser, String message, String type) {
        if (originUser != null && originUser.getSupervisor() != null) {
            Utilisateur supervisor = originUser.getSupervisor();
            // Avoid duplicate if supervisor is also admin, though createNotification
            // doesn't check.
            // Ideally we check if we already notified him as admin, but simpler is
            // acceptable.
            createNotification(supervisor.getId(), message, type);
        }
    }

    public void notifyObservers(String message, String type, Utilisateur originUser) {
        notifyAdmins(message, type);
        notifySupervisor(originUser, message, type);
    }

    public void markAllAsRead(Long userId) {
        List<Notification> unread = notificationRepository.findByUserIdAndIsReadFalse(userId);
        for (Notification n : unread) {
            n.setRead(true);
        }
        notificationRepository.saveAll(unread);
    }
}
