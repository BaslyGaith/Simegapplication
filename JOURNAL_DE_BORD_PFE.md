# JOURNAL DE BORD - PROJET DE FIN D'ÉTUDES (PFE)
**Candidat :** [Votre Nom]
**Projet :** SIMEG (Système Intégré de Management et d'Évaluation de Gouvernance)
**Entreprise :** VERMEG
**Période :** Février 2026 - Juin 2026

---

## 📅 MOIS 1 : ANALYSE ET MISE EN PLACE DE L'ARCHITECTURE

### Semaine 1 & 2 : Lancement et Spécifications
*   **Objectifs :** Compréhension du besoin métier et choix de la stack technique.
*   **Réalisations :**
    *   Analyse de l'existant chez VERMEG concernant la gestion RH et les évaluations.
    *   Rédaction du cahier des charges fonctionnel.
    *   Choix de la stack : **Spring Boot 3.2.4** (Backend) et **Angular 17** (Frontend).
    *   Conception du diagramme de cas d'utilisation global.
*   **Difficultés :** Définition des frontières entre les rôles (N+1, RH, Admin).

### Semaine 3 & 4 : Architecture et Authentification
*   **Objectifs :** Mise en place du socle technique et de la sécurité.
*   **Réalisations :**
    *   Initialisation des projets Backend et Frontend.
    *   Implémentation de la sécurité avec **Spring Security 6** et **JWT**.
    *   Intégration du **SSO Google OAuth 2.0** pour une connexion simplifiée.
    *   Création des entités de base (Utilisateur, Rôle).
*   **Difficultés :** Configuration de la SecurityFilterChain avec les nouveaux standards de Spring Security 6.

---

## 📅 MOIS 2 : MODULES RH ET HIÉRARCHIE DYNAMIQUE

### Semaine 5 & 6 : Gestion des Utilisateurs et OrgChart
*   **Objectifs :** Visualisation de la structure organisationnelle.
*   **Réalisations :**
    *   Développement du module CRUD Utilisateurs (Admin).
    *   Création de l'**Organigramme Dynamique** (OrgChart) interactif.
    *   Implémentation de la logique de réassignation hiérarchique avec historique.
    *   Gestion des avatars et des profils utilisateurs.
*   **Difficultés :** Algorithme de construction de l'arbre récursif pour l'organigramme.

### Semaine 7 & 8 : Gestion des Congés (Leave Management)
*   **Objectifs :** Automatisation du flux de demandes d'absence.
*   **Réalisations :**
    *   Création du formulaire de demande de congé (gestion des demi-journées).
    *   Système d'upload de justificatifs (Certificats médicaux, etc.).
    *   Workflow de validation N+1 (Approbation/Rejet avec notification).
    *   Calcul automatique des soldes de congés.
*   **Difficultés :** Gestion des conflits entre les dates de congés et les deadlines de tâches.

---

## 📅 MOIS 3 : GESTION DE PROJETS ET COLLABORATION

### Semaine 9 & 10 : Projets, Équipes et Kanban
*   **Objectifs :** Suivi opérationnel des activités.
*   **Réalisations :**
    *   Module de création de projets et composition d'équipes.
    *   Développement du **Tableau Kanban** (Drag & Drop) pour les tâches.
    *   Gestion des sous-tâches avec calcul automatique de la progression (%).
    *   Système de commentaires et historique des tâches.
*   **Difficultés :** Synchronisation en temps réel de l'état du Kanban entre plusieurs utilisateurs.

### Semaine 11 & 12 : Communication et Notifications Live
*   **Objectifs :** Améliorer l'expérience collaborative.
*   **Réalisations :**
    *   Mise en place du **Chat Interne** en temps réel via **WebSockets (SockJS/STOMP)**.
    *   Moteur de notifications "Push" (Toasts) pour chaque événement système.
    *   Développement de l'**Assistant IA (Chatbot)** intégré (API OpenAI) pour aider les utilisateurs.
*   **Difficultés :** Gestion de la persistance des messages et des sessions WebSocket.

---

## 📅 MOIS 4 : PERFORMANCE ET FINALISATION

### Semaine 13 & 14 : Cycle d'Évaluation de la Performance
*   **Objectifs :** Digitalisation du processus d'évaluation annuelle.
*   **Réalisations :**
    *   Lancement de campagnes de performance par les RH.
    *   Définition des objectifs (KPIs) par les managers.
    *   Formulaire d'auto-évaluation pour les employés.
    *   Calcul de la note finale pondérée et archivage des résultats.
*   **Difficultés :** Modélisation de la pondération complexe des objectifs.

### Semaine 15 & 16 : BI Dashboard, Docker et Documentation
*   **Objectifs :** Analyse de données et déploiement.
*   **Réalisations :**
    *   Développement du **Dashboard BI** (ECharts) pour les statistiques décisionnelles.
    *   Conteneurisation complète de l'application avec **Docker Compose** (MySQL, Redis, Spring, Angular).
    *   Finalisation de tous les diagrammes UML (Classes, Séquences, Déploiement).
    *   Rédaction du rapport de stage final.
*   **Difficultés :** Optimisation des images Docker pour réduire le temps de build.

---

## ✅ BILAN TECHNIQUE
*   **Backend :** Java 17, Spring Boot 3, Hibernate, MySQL, Redis.
*   **Frontend :** Angular 17, Material UI, RxJS, ECharts.
*   **DevOps/Outils :** Docker, GitHub, WebSocket, JWT, OpenAI API.
