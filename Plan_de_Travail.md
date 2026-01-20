# 📋 Plan de Travail - Projet de Fin d'Études

---

## 🎯 Informations Générales du Projet

| Élément | Détails |
|---------|---------|
| **Titre du Projet** | SIMEG - Système d'Information de Management des Employés et de Gestion |
| **Date de création** | 28 Décembre 2025 |
| **Encadrant Académique** | Yosra SHIL |
| **Type** | Projet de Fin d'Études (PFE) |

---

## 📝 Description du Projet

Le projet **SIMEG** est né de la volonté de centraliser les processus RH ainsi que la gestion opérationnelle des projets, le suivi financier des équipes et le support technique au sein d'une **plateforme unique, sécurisée et moderne**.

L'entreprise **Vermeg** souhaite dépasser la simple gestion administrative pour se doter d'un véritable **Système d'Information (SI) intégré**.

### 🎯 Objectifs Stratégiques

| Objectif | Description |
|----------|-------------|
| **Centralisation des Données** | Fusionner les silos d'information (RH, Projets, Support) en une base de données unifiée |
| **Pilotage Opérationnel** | Offrir aux managers une vision 360° sur leurs équipes |
| **Optimisation des Processus** | Digitaliser et automatiser les workflows de validation |
| **Amélioration de la Collaboration** | Fluidifier la communication interne via des outils intégrés |

---

## ❓ Problématique(s)

### Contexte Actuel

1. **Dispersion des données** : Les informations RH, projets et support sont dispersées dans différents systèmes non connectés, créant des silos d'information.

2. **Processus manuels** : Les workflows de validation (congés, notes de frais, objectifs) sont traités manuellement, entraînant des délais de traitement importants.

3. **Manque de visibilité** : Les managers n'ont pas une vision globale et en temps réel de leurs équipes (congés, tâches, charge de travail).

4. **Communication fragmentée** : L'absence d'outils de communication intégrés complique les échanges et la collaboration.

### Questions Clés

- Comment centraliser toutes les informations RH et projets dans une plateforme unique ?
- Comment automatiser les workflows de validation tout en respectant les niveaux hiérarchiques ?
- Comment offrir une visibilité en temps réel sur les activités des équipes ?
- Comment améliorer la collaboration et la communication interne ?

---

## ⚙️ Fonctionnalités Implémentées

### 1. Domaine Ressources Humaines (RH)

#### 1.1 Gestion des Dossiers Employés
| Fonctionnalité | Status | Description |
|----------------|--------|-------------|
| Fiche signalétique | ✅ | État civil, coordonnées, contrat |
| Gestion de carrière | ✅ | Postes, ancienneté, historique |
| Gestion documentaire | ✅ | Contrats, avenants, photos |
| Profil utilisateur | ✅ | Modification des informations personnelles |

#### 1.2 Gestion des Congés et Absences
| Fonctionnalité | Status | Description |
|----------------|--------|-------------|
| Demandes de congés | ✅ | Saisie avec calcul automatique des soldes |
| Workflow validation | ✅ | Multi-niveaux (Manager > RH) |
| Calendrier équipe | ✅ | Visibilité des présences |
| Types de congés | ✅ | Payés, maladie, sans solde, etc. |

#### 1.3 Gestion de la Performance
| Fonctionnalité | Status | Description |
|----------------|--------|-------------|
| Objectifs (MPO) | ✅ | Définition et suivi d'objectifs SMART |
| Évaluations | ✅ | Formulaires d'évaluation périodiques |
| Feedback 360° | ✅ | Évaluation par les pairs |
| Indicateurs | ✅ | Progression, statuts |

#### 1.4 Gestion des Formations
| Fonctionnalité | Status | Description |
|----------------|--------|-------------|
| Catalogue formations | ✅ | Liste des formations disponibles |
| Inscriptions | ✅ | Gestion des inscriptions |
| Historique | ✅ | Suivi des formations suivies |

### 2. Domaine Gestion de Projet

#### 2.1 Portefeuille Projets
| Fonctionnalité | Status | Description |
|----------------|--------|-------------|
| Création projets | ✅ | Définition budgets et échéances |
| Constitution équipes | ✅ | Assignation des ressources |
| Historique équipes | ✅ | Suivi des changements d'équipe |
| Suivi avancement | ✅ | Progression et jalons |

#### 2.2 Gestion des Tâches (Task Management)
| Fonctionnalité | Status | Description |
|----------------|--------|-------------|
| Tableaux Kanban | ✅ | To Do, In Progress, Done |
| Détail tâches | ✅ | Priorités, statuts, pièces jointes |
| Sous-tâches | ✅ | Checklists avec progression |
| Commentaires | ✅ | Discussion sur les tâches |
| Assignation | ✅ | Attribution avec notifications |
| Historique | ✅ | Suivi des modifications |
| Participants | ✅ | Gestion des participants aux tâches |

#### 2.3 Suivi du Temps (Timesheet)
| Fonctionnalité | Status | Description |
|----------------|--------|-------------|
| WorkLog | ✅ | Enregistrement du temps passé |
| Calendrier personnel | ✅ | Vue calendrier des activités |
| Rapports financiers | ✅ | Calcul des coûts et revenus |

### 3. Domaine Services Généraux & Support

#### 3.1 Gestion des Dépenses
| Fonctionnalité | Status | Description |
|----------------|--------|-------------|
| Saisie dépenses | ✅ | Dématérialisée avec justificatifs |
| Workflow approbation | ✅ | Manager > Service Financier |
| Tableaux de bord | ✅ | Suivi des coûts |

#### 3.2 Gestion des Réclamations
| Fonctionnalité | Status | Description |
|----------------|--------|-------------|
| Canal réclamations | ✅ | Remontée d'incidents |
| Suivi traitement | ✅ | Statuts de résolution |

### 4. Domaine Communication & Collaboration

| Fonctionnalité | Status | Description |
|----------------|--------|-------------|
| Chat temps réel | ✅ | Messagerie instantanée WebSocket |
| Notifications push | ✅ | Alertes temps réel |
| Notifications email | ✅ | Alertes par email |
| Centre notifications | ✅ | Historique des notifications |

### 5. Domaine Administration & Sécurité

| Fonctionnalité | Status | Description |
|----------------|--------|-------------|
| Gestion utilisateurs | ✅ | CRUD complet |
| Gestion rôles (RBAC) | ✅ | Admin, RH, Manager, Employé |
| Authentification JWT | ✅ | Tokens sécurisés |
| Thème Dark/Light | ✅ | Support natif des deux modes |

---

## 🛠️ Technologies Utilisées

### Backend (Spring Boot)
| Technologie | Version | Usage |
|-------------|---------|-------|
| **Java** | 17 | Langage principal |
| **Spring Boot** | 3.x | Framework backend |
| **Spring Security** | 6.x | Sécurité et authentification JWT |
| **Spring Data JPA** | - | Accès aux données |
| **Hibernate** | - | ORM |
| **WebSocket (STOMP)** | - | Temps réel (Chat, Notifications) |
| **MySQL** | 8.0 | Base de données |
| **Maven** | - | Gestion des dépendances |

### Frontend (Angular)
| Technologie | Version | Usage |
|-------------|---------|-------|
| **Angular** | 17+ | Framework frontend |
| **TypeScript** | - | Langage principal |
| **Angular Material** | - | Composants UI |
| **RxJS** | - | Programmation réactive |
| **STOMP.js** | - | Client WebSocket |
| **Chart.js** | - | Graphiques et statistiques |

### DevOps & Outils
| Technologie | Usage |
|-------------|-------|
| **Git** | Versionnement du code |
| **Microsoft Azure DevOps** | Gestion de projet et CI/CD |
| **npm** | Gestion des packages frontend |

### Méthodologie
| Élément | Description |
|---------|-------------|
| **Scrum** | Méthodologie Agile |
| **Sprints** | Itérations de 2-3 semaines |

---

## 🏢 Entreprise d'Accueil

### Informations Générales

| Élément | Détails |
|---------|---------|
| **Nom** | Medianet |
| **Label** | Medianet |
| **Siège Social** | Menzah 4, 1004 Tunis |
| **Adresse** | Avenue Habib Bourguiba, 10 décembre, Gouvernorat de Ariana, Tunisia |
| **Secteur d'Activité** | Computer programming activities |

### Coordonnées

| Contact | Valeur |
|---------|--------|
| **E-Mail** | Info@medianet.com.tn |
| **Téléphone** | +216 71 827 484 |
| **Fax** | +216 71 827 484 |

### Encadrant Entreprise

| Élément | Détails |
|---------|---------|
| **Nom** | Mechich Yassine |
| **E-Mail** | yassine.mechich@medianet.com.tn |

---

## � Architecture du Projet

### Structure Backend (`com.mission.simeg`)

```
📦 simeg
├── 📁 Controller/         # Contrôleurs REST API
│   ├── AdminController
│   ├── ChatController
│   ├── EvaluationController
│   ├── Feedback360Controller
│   ├── LeaveRequestController
│   ├── NotificationController
│   ├── ObjectifController
│   ├── TrainingController
│   ├── UtilisateurController
│   └── Project/
│       ├── ProjetController
│       └── TacheController
├── 📁 Entites/            # Entités JPA (33 entités)
│   ├── Utilisateur
│   ├── Projet
│   ├── Tache / SousTache
│   ├── LeaveRequest
│   ├── Evaluation
│   ├── Feedback360
│   ├── Training
│   ├── Notification
│   └── ...
├── 📁 Services/           # Logique métier
├── 📁 Repositories/       # Accès données JPA
├── 📁 DTO/                # Data Transfer Objects
├── 📁 config/             # Configuration (Security, WebSocket)
└── 📁 Exceptions/         # Gestion des exceptions
```

### Structure Frontend (Angular)

```
📦 app
├── 📁 Component/
│   └── 📁 dashboard/
│       ├── 📁 calendar/        # Calendrier
│       ├── 📁 depense/         # Gestion dépenses
│       ├── 📁 equipe/          # Gestion équipes
│       ├── 📁 feedback/        # Feedbacks
│       ├── 📁 feedback360/     # Évaluation 360°
│       ├── 📁 groups/          # Groupes
│       ├── 📁 home/            # Accueil
│       ├── 📁 leave/           # Congés
│       ├── 📁 performance/     # Performance
│       ├── 📁 profile/         # Profil utilisateur
│       ├── 📁 project/         # Projets & Tâches
│       ├── 📁 reclamation/     # Réclamations
│       ├── 📁 settings/        # Paramètres
│       ├── 📁 statistics/      # Statistiques
│       └── 📁 utilisateur/     # Gestion utilisateurs
├── 📁 Service/                 # Services Angular
└── 📁 Guards/                  # Guards d'authentification
```

---

## 📅 Planning et Sprints Réalisés

### Sprint 1 : Infrastructure & Authentification
| Tâche | Status |
|-------|--------|
| Configuration Spring Boot & Angular | ✅ |
| Base de données MySQL | ✅ |
| Authentification JWT | ✅ |
| Gestion des rôles RBAC | ✅ |
| Interface Login/Register | ✅ |

### Sprint 2 : Module RH - Employés & Congés
| Tâche | Status |
|-------|--------|
| CRUD Utilisateurs | ✅ |
| Profil employé | ✅ |
| Gestion des congés | ✅ |
| Workflow validation congés | ✅ |
| Calendrier d'équipe | ✅ |

### Sprint 3 : Module Gestion de Projet
| Tâche | Status |
|-------|--------|
| CRUD Projets | ✅ |
| Constitution équipes | ✅ |
| Historique équipes | ✅ |
| Tableau Kanban | ✅ |
| Gestion des tâches | ✅ |

### Sprint 4 : Tâches Avancées
| Tâche | Status |
|-------|--------|
| Sous-tâches (checklists) | ✅ |
| Commentaires sur tâches | ✅ |
| Historique des modifications | ✅ |
| Assignation & Participants | ✅ |
| Permissions par rôle | ✅ |

### Sprint 5 : Performance & Évaluation
| Tâche | Status |
|-------|--------|
| Objectifs (MPO) | ✅ |
| Évaluations périodiques | ✅ |
| Feedback 360° | ✅ |
| Gestion des formations | ✅ |

### Sprint 6 : Communication & Notifications
| Tâche | Status |
|-------|--------|
| WebSocket integration | ✅ |
| Chat temps réel | ✅ |
| Système de notifications | ✅ |
| Notifications push | ✅ |

### Sprint 7 : Services Généraux & Finitions
| Tâche | Status |
|-------|--------|
| Gestion des dépenses | ✅ |
| Gestion des réclamations | ✅ |
| Timesheet & WorkLog | ✅ |
| Thème Dark/Light | ✅ |
| Statistiques & Dashboard | ✅ |

---

## 📚 Livrables

| N° | Livrable | Description | Status |
|----|----------|-------------|--------|
| 1 | Cahier des charges | Spécifications détaillées | ✅ |
| 2 | Architecture technique | Document d'architecture | ✅ |
| 3 | Backend API | API REST Spring Boot | ✅ |
| 4 | Frontend | Application Angular | ✅ |
| 5 | Base de données | Schéma MySQL | ✅ |
| 6 | Documentation API | Endpoints REST | ✅ |
| 7 | Guide utilisateur | Manuel d'utilisation | 🔄 |
| 8 | Rapport final | Documentation PFE | 🔄 |

---

## 🎯 Indicateurs de Succès

### Fonctionnalités Clés Implémentées

| Module | Fonctionnalités | Complété |
|--------|-----------------|----------|
| Authentification | Login, JWT, Rôles | 100% |
| Utilisateurs | CRUD, Profil, Organigramme | 100% |
| Congés | Demandes, Validation, Calendrier | 100% |
| Projets | CRUD, Équipes, Historique | 100% |
| Tâches | Kanban, Sous-tâches, Commentaires | 100% |
| Performance | Objectifs, Évaluations, 360° | 100% |
| Formations | Catalogue, Inscriptions | 100% |
| Communication | Chat, Notifications | 100% |
| Services | Dépenses, Réclamations | 100% |
| Dashboard | Statistiques, Graphiques | 100% |

### Qualité Technique

| Critère | Objectif | Réalisé |
|---------|----------|---------|
| Architecture MVC | ✅ | ✅ |
| Sécurité JWT | ✅ | ✅ |
| WebSocket temps réel | ✅ | ✅ |
| Responsive Design | ✅ | ✅ |
| Dark/Light Mode | ✅ | ✅ |

---

## 🤝 Parties Prenantes

| Rôle | Nom | Responsabilité |
|------|-----|----------------|
| **Étudiant** | Basly Gaith | Développement et implémentation |
| **Encadrant Académique** | Yosra SHIL | Supervision académique |
| **Encadrant Entreprise** | Mechich Yassine | Supervision technique |
| **Entreprise** | Medianet | Accueil et ressources |

---

## ⚠️ Points d'Attention

| Élément | Action |
|---------|--------|
| Documentation | Finaliser le rapport PFE |
| Tests | Ajouter des tests unitaires |
| Déploiement | Préparation pour la production |
| Manuel | Créer le guide utilisateur |

---

**Document créé le** : 28 Décembre 2025  
**Dernière mise à jour** : 28 Décembre 2025  
**Version** : 1.0

---

*Ce document résume le travail réalisé sur le projet SIMEG - Système d'Information de Management des Employés et de Gestion.*
