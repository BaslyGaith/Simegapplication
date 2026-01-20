package com.mission.simeg.Entites;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificationSettings {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "user_id", referencedColumnName = "id")
    private Utilisateur user;

    @Builder.Default
    private boolean emailNotificationsEnabled = true;

    @Builder.Default
    private boolean pushNotificationsEnabled = true;

    @Builder.Default
    private boolean taskNotificationsEnabled = true;

    @Builder.Default
    private boolean projectNotificationsEnabled = true;

    @Builder.Default
    private boolean teamNotificationsEnabled = true;
}
