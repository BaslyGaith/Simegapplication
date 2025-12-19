# Plan de Test - RH-Manager Application

Ce document décrit le plan de test pour valider les fonctionnalités de l'application RH-Manager.

## 1. Environnement de Test
*   **Navigateur :** Chrome (Dernière version), Firefox ou Edge.
*   **OS :** Windows.
*   **Backend :** Serveur Spring Boot lancé localement (Port 8082).
*   **Frontend :** Serveur Angular lancé localement (Port 4200).
*   **Base de données :** MySQL (ou H2 selon config).

## 2. Rôles Utilisateurs pour les Tests
Assurez-vous d'avoir les comptes suivants créés en base de données :
*   **ADMIN :** Accès total.
*   **MANAGER :** Accès à ses équipes, ses projets, validation des congés.
*   **EMPLOYE :** Accès à ses tâches, demande de congés.
*   **RH :** Gestion des utilisateurs, vue globale.

---

## 3. Scénarios de Test

### 3.1. Authentification & Sécurité
| ID | Scénario | Étapes | Résultat Attendu |
| :--- | :--- | :--- | :--- |
| **AUTH-01** | Connexion réussie | 1. Aller sur `/login`<br>2. Entrer email/mdp valides<br>3. Valider | Redirection vers le Dashboard. Token stocké. |
| **AUTH-02** | Connexion échouée | 1. Entrer des identifiants invalides | Message d'erreur visible. Reste sur login. |
| **AUTH-03** | Déconnexion | 1. Cliquer sur "Logout" dans la sidebar | Redirection vers `/login`. Session nettoyée. |
| **SEC-01** | Protection des Routes | 1. Tenter d'accéder à une URL protégée sans être connecté (ex: `/Dashboard`) | Redirection forcée vers `/login`. |
| **SEC-02** | Accès Refusé (Rôle) | 1. Connecté en tant qu'EMPLOYE<br>2. Tenter d'accéder à `/Dashboard/Users` (réservé Admin/RH) | Redirection vers la page **Access Denied**. |

### 3.2. Gestion des Équipes (Team)
| ID | Scénario | Étapes | Résultat Attendu |
| :--- | :--- | :--- | :--- |
| **TEAM-01** | Création d'équipe | 1. Connecté Admin/RH<br>2. Aller dans "Project Teams"<br>3. Bouton "Create"<br>4. Remplir Nom, Chef, Directeur | L'équipe apparaît dans la liste. |
| **TEAM-02** | Ajout de membre | 1. Ouvrir le détail d'une équipe<br>2. Ajouter un membre existant | Le membre apparaît dans la liste de l'équipe. |

### 3.3. Gestion des Projets
| ID | Scénario | Étapes | Résultat Attendu |
| :--- | :--- | :--- | :--- |
| **PROJ-01** | Création de Projet | 1. Aller dans "Project"<br>2. "Add Project"<br>3. Remplir infos et **Assigner une Équipe** | Projet créé et lié à l'équipe sélectionnée. |
| **PROJ-02** | Visibilité par Rôle | 1. Connecté MANAGER : Voir projets supervisés<br>2. Connecté EMPLOYE : Voir projets assignés | La liste des projets filtre correctement selon le rôle. |

### 3.4. Gestion des Tâches (Core Feature)
| ID | Scénario | Étapes | Résultat Attendu |
| :--- | :--- | :--- | :--- |
| **TASK-01** | Création de Tâche | 1. Dans un Projet, cliquer "+" (Add Task)<br>2. Remplir titre, desc, priorité, assigné<br>3. Sauvegarder | Tâche créée, statut "OPEN" par défaut. |
| **TASK-02** | Kanban Board | 1. Aller dans "Tasks" (Vue Kanban)<br>2. Glisser une tâche de "To Do" à "In Progress" | Le statut de la tâche se met à jour en base. |
| **TASK-03** | Détail & Historique | 1. Cliquer sur une tâche<br>2. Modifier la priorité ou le statut<br>3. Aller dans l'onglet **History** | Une entrée "Changed priority from X to Y" est visible. |
| **TASK-04** | Sous-tâches | 1. Dans le détail, ajouter une sous-tâche<br>2. Cocher la case | La barre de progression de la tâche avance. |
| **TASK-05** | Commentaire Obligatoire | 1. Changer le statut via le menu déroulant (ex: vers DONE) | Une modale demande un commentaire. Le statut change après validation. |
| **TASK-06** | Assignation Membre | 1. Dans le détail, éditer "Assignee"<br>2. Rechercher un membre de l'équipe | Seuls les membres de l'équipe projet sont proposés. Assignation réussie. |

### 3.5. Manager Dashboard (Nouvelle Feature)
| ID | Scénario | Étapes | Résultat Attendu |
| :--- | :--- | :--- | :--- |
| **DASH-01** | Vue d'ensemble | 1. Connecté en tant que MANAGER<br>2. Aller sur "Manager Dashboard" | Les cartes KPI (Overdue, On Leave) s'affichent avec des données réelles. |
| **DASH-02** | Sélecteur d'équipe | 1. Si manager de plusieurs équipes, changer d'équipe dans le menu | Les données se rafraîchissent pour l'équipe sélectionnée. |
| **DASH-03** | Alertes | 1. Avoir une tâche en retard (Date fin < Aujourd'hui)<br>2. Vérifier "Urgent Attention" | La tâche apparaît dans la liste rouge/urgente. |

### 3.6. Gestion des Congés (Leave)
| ID | Scénario | Étapes | Résultat Attendu |
| :--- | :--- | :--- | :--- |
| **LEAVE-01** | Demande (Employé) | 1. Connecté EMPLOYE<br>2. "Leave Management" -> Demander congé | La demande apparaît en statut "PENDING". |
| **LEAVE-02** | Validation (Manager) | 1. Connecté MANAGER<br>2. Voir les demandes de son équipe<br>3. Accepter une demande | Statut passe à "ACCEPTED". |

### 3.7. UI & UX
| ID | Scénario | Étapes | Résultat Attendu |
| :--- | :--- | :--- | :--- |
| **UI-01** | Dark Mode | 1. Activer le switch Dark Mode dans la navbar | L'interface (fonds, textes, cartes) passe en couleurs sombres lisibles. |
| **UI-02** | Responsive | 1. Réduire la fenêtre (taille mobile/tablette) | La sidebar se replie/cache, le layout s'adapte (grilles passent en colonnes). |

---

## 4. Procédure de Rapport de Bug
Si un test échoue, noter :
1.  L'ID du test (ex: TASK-03).
2.  Le comportement observé.
3.  Toute erreur dans la console (F12) ou le terminal backend.
