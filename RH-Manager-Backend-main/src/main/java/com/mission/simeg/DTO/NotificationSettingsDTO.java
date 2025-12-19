package com.mission.simeg.DTO;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificationSettingsDTO {
    private boolean emailNotificationsEnabled;
    private boolean pushNotificationsEnabled;
    private boolean taskNotificationsEnabled;
    private boolean projectNotificationsEnabled;
    private boolean teamNotificationsEnabled;
}
