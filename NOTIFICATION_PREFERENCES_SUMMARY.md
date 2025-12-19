# Notification Preferences API

## Overview
Backend support has been added to allow users to configure their notification preferences and to prevent spam via duplicate detection.

## New Endpoints

### Get User Settings
**GET** `/notifications/settings`
- **Auth**: Required
- **Response**: `NotificationSettingsDTO`
  ```json
  {
    "emailNotificationsEnabled": true,
    "pushNotificationsEnabled": true,
    "taskNotificationsEnabled": true,
    "projectNotificationsEnabled": true,
    "teamNotificationsEnabled": true
  }
  ```

### Update User Settings
**PUT** `/notifications/settings`
- **Auth**: Required
- **Body**: `NotificationSettingsDTO`
  ```json
  {
    "emailNotificationsEnabled": false,
    "pushNotificationsEnabled": true,
    "taskNotificationsEnabled": true,
    "projectNotificationsEnabled": false,
    "teamNotificationsEnabled": true
  }
  ```
- **Response**: 200 OK

## Spam Prevention (Backend Logic)
- **Deduplication**: The system automatically checks for duplicate notifications (Same User + Same Message) created within the **last 2 minutes**.
- **Result**: If a specific action triggers multiple identical events (e.g. accidental double-click), only the first notification is sent.

## Next Steps for Frontend
1. Create a `NotificationSettingsComponent`.
2. Fetch settings on load using `GET /notifications/settings`.
3. Display toggles (switches) for each preference.
4. Call `PUT /notifications/settings` when toggles change.
