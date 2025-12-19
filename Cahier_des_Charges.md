# Cahier des Charges - SIMEG
**(Système d'Information de Management des Employés et de Gestion)**

---

## 1. Présentation Générale

### 1.1 Contexte et Vision
L'entreprise Vermeg souhaite dépasser la simple gestion administrative pour se doter d'un véritable **Système d'Information (SI)** intégré. Le projet **SIMEG** est né de la volonté de centraliser non seulement les processus RH, mais également la gestion opérationnelle des projets, le suivi financier des équipes et le support technique, au sein d'une plateforme unique, sécurisée et moderne.

### 1.2 Objectifs Stratégiques
Le déploiement de SIMEG vise à atteindre les objectifs suivants :
*   **Centralisation des Données** : Fusionner les silos d'information (RH, Projets, Support) en une base de données unifiée.
*   **Pilotage Opérationnel** : Offrir aux managers une vision 360° sur leurs équipes (congés, tâches, performance, charge de travail).
*   **Optimisation des Processus** : Digitaliser et automatiser les workflows de validation (congés, notes de frais, objectifs) pour réduire les délais de traitement.
*   **Amélioration de la Collaboration** : Fluidifier la communication interne grâce à des outils intégrés (Chat, Notifications temps réel, Feedback).

---

## 2. Périmètre Fonctionnel

Le périmètre de SIMEG couvre quatre domaines fonctionnels majeurs : **Ressources Humaines**, **Gestion de Projet**, **Services Généraux** et **Administration**.

### 2.1 Domaine Ressources Humaines (RH)
Ce module constitue le cœur de la gestion du capital humain.

*   **Gestion des Dossiers Employés**
    *   Fiche signalétique complète (état civil, coordonnées, contrat).
    *   Gestion de carrière (postes, ancienneté, historique salarial).
    *   Gestion documentaire (contrats, avenants).
*   **Gestion des Congés et Absences**
    *   Saisie des demandes (congés payés, maladie, etc.) avec calcul automatique des soldes.
    *   Workflow de validation multi-niveaux (Manager > Directeur > RH).
    *   Calendrier d'équipe pour la visibilité des présences.
*   **Gestion de la Performance**
    *   **Gestion par Objectifs (MPO)** : Définition et suivi d'objectifs SMART (Statut, progression %).
    *   **Campagnes d'Évaluation** : Formulaires d'évaluation périodiques (période d'essai, annuelle).
    *   **Feedback 360°** : Système d'évaluation par les pairs pour une vision complète des compétences.
*   **Gestion des Formations**
    *   Catalogue des formations disponibles.
    *   Suivi des inscriptions et de l'historique de formation des collaborateurs.

### 2.2 Domaine Gestion de Projet
Ce module permet le suivi opérationnel des activités de l'entreprise.

*   **Planification et Suivi**
    *   **Gestion de Portefeuille Projets** : Création de projets, définition des budgets et des échéances.
    *   **Constitution d'Équipes** : Assignation des ressources humaines aux projets.
*   **Gestion des Tâches (Task Management)**
    *   **Tableaux Kanban** : Visualisation du flux de travail (To Do, In Progress, Done).
    *   **Détail des Tâches** : Priorités, statuts, sous-tâches (checklists), pièces jointes et commentaires.
    *   **Assignation** : Attribution des tâches aux membres de l'équipe avec notifications.
    *   **Suivi de la Charge (Workload)** : Indicateurs de charge de travail pour éviter la surcharge des équipes.

### 2.3 Domaine Services Généraux & Support
Ce module gère les aspects logistiques et financiers quotidiens.

*   **Gestion des Notes de Frais (Dépenses)**
    *   Saisie dématérialisée des dépenses professionnelles avec justificatifs.
    *   Workflow d'approbation (Manager) et de remboursement (Service Financier).
    *   Tableaux de bord de suivi des coûts par projet ou département.
*   **Gestion des Réclamations**
    *   Canal sécurisé pour remonter des incidents ou des plaintes.
    *   Suivi du traitement des réclamations avec statut de résolution.
*   **Support Technique IT**
    *   Système de ticketing pour les demandes d'assistance informatique.
    *   Suivi des incidents et communication avec le support.

### 2.4 Domaine Communication & Collaboration
*   **Messagerie Instantanée (Chat)** : Système de discussion en temps réel intégré pour faciliter les échanges rapides.
*   **Centre de Notifications** : Alertes push et email pour les événements importants (validations, nouvelles tâches, rappels).

### 2.5 Domaine Administration & Sécurité
*   **Gestion des Utilisateurs et Rôles (RBAC)** :
    *   Rôles prédéfinis : Administrateur, RH, Directeur, Manager, Employé, Financier.
    *   Gestion fine des permissions par module.
*   **Paramétrage Global** : Configuration des types de congés, départements, et paramètres système.

---

## 3. Architecture Technique

Le système SIMEG est conçu pour être robuste, évolutif et sécurisé, reposant sur une architecture moderne.

### 3.1 Backend (Serveur d'Applications)
*   **Technologie** : Java 17 avec le framework Spring Boot 3.
*   **Architecture** : RESTful API, multicouches (Controller, Service, DAO).
*   **Sécurité** : Spring Security 6 avec authentification Stateless via **JWT (JSON Web Tokens)**.
*   **Temps Réel** : Implémentation de **WebSocket (STOMP)** pour les notifications et le chat.
*   **Persistance** : Spring Data JPA / Hibernate.

### 3.2 Frontend (Interface Utilisateur)
*   **Technologie** : Angular 17+ (TypeScript).
*   **Design System** : Interface moderne basée sur **Angular Material**.
*   **Expérience Utilisateur (UX)** :
    *   Design responsive (Desktop/Tablet/Mobile).
    *   **Mode Sombre (Dark Mode)** et Mode Clair supportés nativement via tokens CSS.
    *   Composants interactifs riches (Drag & Drop Kanban, Graphiques dynamiques).

### 3.3 Infrastructure de Données
*   **SGBD** : MySQL 8.0 pour le stockage relationnel.
*   **Stockage de Fichiers** : Gestion sécurisée des pièces jointes (Justificatifs, CVs, Photos).

---

## 4. Livrables et Jalons

Le projet aboutira à la livraison des éléments suivants :
1.  **Solution Logicielle** : Code source complet (Backend `com.mission.simeg` + Frontend) versionné sous Git.
2.  **Base de Données** : Scripts de déploiement et jeux de données initiaux.
3.  **Documentation** :
    *   Spécifications techniques détaillées.
    *   Guilde d'utilisateur et d'administration.
    *   Documentation API (Swagger).

---
*Document de Référence - Projet SIMEG - Décembre 2025*
