# 📊 Guide de Placement des Diagrammes - Rapport PFE SIMEG

Ce guide indique comment générer les images PNG à partir des fichiers PlantUML (.puml) et où les placer dans le rapport LaTeX.

---

## 🛠️ Comment Générer les Images PNG

### Option 1 : PlantUML Online
1. Aller sur https://www.plantuml.com/plantuml/uml
2. Copier le contenu du fichier .puml
3. Cliquer sur "Submit" → Télécharger l'image PNG

### Option 2 : Extension VS Code
1. Installer l'extension "PlantUML" dans VS Code
2. Ouvrir le fichier .puml
3. Ctrl+Shift+P → "PlantUML: Export Current Diagram"
4. Choisir PNG comme format

### Option 3 : Ligne de commande
```bash
java -jar plantuml.jar diagrams/*.puml
```

---

## 📁 Fichiers Existants et Placement

### Diagrammes déjà en PNG (racine du projet)
| Fichier | Placement dans Rapport |
|---------|------------------------|
| `SIMEG_Diagramme_Classes_UML.png` | **Chapitre 2** - Diagramme de classe global |
| `gantt_chart_pfe_simeg.png` | **Chapitre 1** - Planning du projet |

---

## 📂 Diagrammes à Générer (dossier `diagrams/`)

### Chapitre 1 : Étude Générale
| Fichier Source | Image à Générer | Placement |
|----------------|-----------------|-----------|
| `deployment_diagram.puml` | `deployment_diagram.png` | Architecture de la solution |

### Chapitre 2 : Analyse Préliminaire
| Fichier Source | Image à Générer | Placement |
|----------------|-----------------|-----------|
| `use_case_global.puml` | `use_case_global.png` | Diagramme de cas d'utilisation général |
| `class_diagram_complete.puml` | `class_diagram_complete.png` | Diagramme de classe global (alternative) |

### Chapitre 3 : Release 1 (Authentification & Utilisateurs)
| Fichier Source | Image à Générer | Placement |
|----------------|-----------------|-----------|
| `use_case_users.puml` | `use_case_users.png` | Cas d'utilisation - Module utilisateurs |
| `class_diagram_users.puml` | `class_diagram_users.png` | Diagramme de classe - Utilisateurs |
| `sequence_authentication.puml` | `sequence_authentication.png` | Séquence - Connexion JWT |
| `sequence_sso_azure.puml` | `sequence_sso_azure.png` | Séquence - SSO Google (adapter le titre) |
| `sequence_password_recovery.puml` | `sequence_password_recovery.png` | Séquence - Récupération mot de passe |
| `sequence_user_registration.puml` | `sequence_user_registration.png` | Séquence - Création utilisateur |
| `sequence_file_upload.puml` | `sequence_file_upload.png` | Séquence - Upload photo/documents |
| `sequence_orgchart_reassign.puml` | `sequence_orgchart_reassign.png` | Séquence - Réaffectation N+1 |

### Chapitre 4 : Release 2 (Projets & Tâches)
| Fichier Source | Image à Générer | Placement |
|----------------|-----------------|-----------|
| `use_case_projects.puml` | `use_case_projects.png` | Cas d'utilisation - Module projets |
| `class_diagram_projects.puml` | `class_diagram_projects.png` | Diagramme de classe - Projets/Tâches |
| `sequence_project_creation.puml` | `sequence_project_creation.png` | Séquence - Création projet |
| `sequence_team_management.puml` | `sequence_team_management.png` | Séquence - Gestion équipes |
| `sequence_task_lifecycle.puml` | `sequence_task_lifecycle.png` | Séquence - Cycle de vie tâche |
| `sequence_subtask_management.puml` | `sequence_subtask_management.png` | Séquence - Gestion sous-tâches |
| `sequence_support_ticket.puml` | `sequence_support_ticket.png` | Séquence - Ticket support |

### Chapitre 5 : Release 3 (RH & Performance)
| Fichier Source | Image à Générer | Placement |
|----------------|-----------------|-----------|
| `use_case_hr.puml` | `use_case_hr.png` | Cas d'utilisation - Module RH |
| `class_diagram_leave.puml` | `class_diagram_leave.png` | Diagramme de classe - Congés |
| `class_diagram_performance.puml` | `class_diagram_performance.png` | Diagramme de classe - Performance |
| `sequence_leave_submission.puml` | `sequence_leave_submission.png` | Séquence - Soumission congé |
| `sequence_leave_approval.puml` | `sequence_leave_approval.png` | Séquence - Approbation congé + Risk IA |
| `sequence_performance_cycle.puml` | `sequence_performance_cycle.png` | Séquence - Cycle de performance |
| `sequence_calendar_export.puml` | `sequence_calendar_export.png` | Séquence - Export calendrier |

### Chapitre 6 : Release 4 (IA & Communication)
| Fichier Source | Image à Générer | Placement |
|----------------|-----------------|-----------|
| `use_case_communication.puml` | `use_case_communication.png` | Cas d'utilisation - Communication/IA |
| `class_diagram_communication.puml` | `class_diagram_communication.png` | Diagramme de classe - Communication |
| `sequence_ai_chatbot.puml` | `sequence_ai_chatbot.png` | Séquence - Requête IA SIMEG |
| `sequence_chat_message.puml` | `sequence_chat_message.png` | Séquence - Chat WebSocket |
| `sequence_notification_engine.puml` | `sequence_notification_engine.png` | Séquence - Notifications push |

---

## 📸 Captures d'Écran à Faire

### Dossier à créer : `screenshots/`

#### Release 1 - Authentification
- `login_page.png` - Page de connexion
- `google_sso.png` - Popup SSO Google
- `forgot_password.png` - Formulaire récupération MDP
- `user_list.png` - Liste des utilisateurs (Admin)
- `create_user.png` - Formulaire création utilisateur
- `profile_page.png` - Page profil avec avatar
- `orgchart.png` - Organigramme interactif

#### Release 2 - Projets
- `project_list.png` - Liste des projets en cards
- `project_details.png` - Détails d'un projet
- `create_project.png` - Formulaire création projet
- `kanban_board.png` - Tableau Kanban des tâches
- `task_details.png` - Modal détails tâche
- `gantt_chart.png` - Diagramme de Gantt
- `team_management.png` - Gestion des équipes
- `project_progress.png` - Dashboard progression

#### Release 3 - RH
- `leave_requests.png` - Liste demandes congés
- `leave_form.png` - Formulaire demande congé
- `risk_analysis.png` - Popup analyse risque IA
- `leave_calendar.png` - Calendrier des absences
- `leave_balance.png` - Solde de congés
- `performance_campaigns.png` - Liste campagnes
- `objectives.png` - Gestion objectifs
- `evaluation_form.png` - Formulaire évaluation

#### Release 4 - IA
- `ai_chatbot.png` - Interface chatbot SIMEG AI
- `ai_actions.png` - Boutons d'action IA
- `realtime_chat.png` - Messagerie temps réel
- `toast_notifications.png` - Notification toast
- `notification_center.png` - Centre de notifications
- `dashboard_home.png` - Page d'accueil dashboard
- `manager_dashboard.png` - Dashboard manager
- `settings_darkmode.png` - Paramètres + dark mode

---

## ✅ Checklist Finale

- [ ] Générer tous les PNG depuis les fichiers .puml
- [ ] Créer le dossier `screenshots/`
- [ ] Faire toutes les captures d'écran de l'application
- [ ] Mettre à jour les chemins dans les fichiers .tex
- [ ] Compiler le rapport avec `pdflatex rapport_pfe_simeg.tex`
- [ ] Vérifier que toutes les images s'affichent correctement

---

## 🔗 Références des Chemins LaTeX

Dans les fichiers .tex, utilisez ces chemins :
```latex
% Pour les diagrammes générés
\includegraphics[width=0.9\textwidth]{diagrams/use_case_global.png}

% Pour les captures d'écran
\includegraphics[width=0.9\textwidth]{screenshots/login_page.png}

% Pour les images existantes à la racine
\includegraphics[width=0.9\textwidth]{SIMEG_Diagramme_Classes_UML.png}
```

Bonne compilation ! 🚀
