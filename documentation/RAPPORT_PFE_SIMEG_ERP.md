# 📄 Rapport de Projet de Fin d'Études (PFE) : Conception et Réalisation d'une Plateforme ERP Intelligente (SIMEG ERP)

**Candidat :** Mohamed Gaith  
**Parcours :** Ingénierie des Systèmes d'Information / Génie Logiciel  
**Sujet :** Développement d'un ERP Modulaire avec Intégration de Business Intelligence (Power BI) et Agent IA Conversationnel (Gemini)

---

## 📋 Sommaire
1. [Introduction Générale](#introduction-générale)
2. [Chapitre 1 : Contexte du Projet](#chapitre-1--contexte-du-projet)
3. [Chapitre 2 : Analyse Fonctionnelle et Modélisation UML](#chapitre-2--analyse-fonctionnelle-et-modélisation-uml)
4. [Chapitre 3 : Architecture et Conception Détaillée](#chapitre-3--conception-détaillée)
5. [Chapitre 4 : Intelligence Artificielle - L'Agent "SIMEG AI"](#chapitre-4--intelligence-artificielle)
6. [Chapitre 5 : Intégration Business Intelligence (Power BI)](#chapitre-5--business-intelligence)
7. [Chapitre 6 : Réalisation et Vision Modulaire](#chapitre-6--réalisation)
8. [Conclusion Générale](#conclusion-générale)

---

## 🌟 Introduction Générale
Ce projet porte sur la création de **SIMEG ERP**, un écosystème logiciel unifié visant à transformer la gestion opérationnelle par l'usage intensif de l'intelligence artificielle et de l'analyse de données. Il fusionne les dimensions Projets (Gantt, Kanban), RH (Congés, Performance, Organigramme Live) et l'**aide à la décision stratégique via l'IA** pour une délégation optimale des tâches.

---

## �️ Chapitre 1 : Contexte du Projet

### 1.1 Problématique
Le pilotage opérationnel chez VERMEG repose sur des outils performants mais fortement silotés : **Jira** (tickets), **MS Teams** (comm), **Chronos** (temps) et un **SIRH** (congés). Cette fragmentation entraîne :
- Un manque de visibilité temps réel sur l'avancement global des projets.
- Une absence de corrélation entre la disponibilité RH et les deadlines critiques.
- Des processus d'affectation manuels sans aide à la décision intelligente.

### 1.2 Objectifs
- Automatiser les flux administratifs (RH/Finance).
- Offrir une planification visuelle avancée (Gantt/Board).
- Intégrer un **Agent IA** capable de comprendre et d'agir sur les données de l'ERP.

---

## ⚙️ Chapitre 2 : Analyse Fonctionnelle et Modélisation UML

### 2.1 Matrice des Rôles et Permissions (RBAC)
Le système gère une hiérarchie stricte via 6 rôles :
- **ADMINISTRATEUR :** Super-utilisateur, audit, gestion des rôles et maintenance.
- **DIRECTOR :** Vision géo-stratégique, accès complet aux Dashboards BI, KPIs globaux.
- **RH (Ressources Humaines) :** Pilotage social, gestion des contrats, absences et organigramme.
- **FINANCIAL :** Maître des coûts, validation des WorkLogs, modèles de prix (Fixed/T&M).
- **MANAGER (Chef de Projet) :** Responsable de l'exécution, assignation, planification Gantt.
- **EMPLOYE :** Opérationnel, saisie de temps, auto-gestion des tâches, chat interactif.

### 2.2 Modélisation UML
- **Diagramme de Classes :** 
    - Relations `OneToMany` entre **Projet** et **Tache**.
    - Gestion des participants via des tables de jointure (`ManyToMany`).
    - Entité **Commentaire** liée dynamiquement aux Tâches pour la traçabilité.
- **Diagramme de Cas d'Utilisation :** Focus sur les interactions transverses (ex: un Employé demande un congé, le Manager reçoit une notification WebSocket).

---

## 🏗️ Chapitre 3 : Architecture et Conception Détaillée

### 3.1 Stack Technologique
- **Frontend :** Angular 17+, composants Standalone, RxJS, Intercepteurs JWT.
- **Backend :** Spring Boot 3, Spring Security, Hibernate/JPA.
- **Temps Réel :** Protocole STOMP sur WebSockets pour les notifications et le Chat.

### 3.2 Conception de la Base de Données
Modèle relationnel optimisé pour le reporting, avec indexation sur les IDs de projet et d'utilisateur pour garantir la fluidité des exports Gantt et BI.

---

## 🤖 Chapitre 4 : Intelligence Artificielle - L'Agent "SIMEG AI" (Le Chatbot)

L'innovation centrale de l'application réside dans son **Chatbot Agentique** :
- **Intégration Gemini 1.5 :** Utilisation de l'API Google Gemini pour le traitement du langage naturel.
- **Context-Awareness (Sensibilité au Contexte) :** Le chatbot n'est pas qu'une interface texte ; il reçoit en temps réel le contexte de l'utilisateur (tâches en cours, projets assignés, solde de congés).
- **Aide à la Décision Opérationnelle (Task Suggestion) :** Intégration d'un service spécialisé permettant de suggérer intelligemment le meilleur collaborateur pour une tâche en analysant sa charge de travail, ses congés prévus et sa présence live.
- **Prompt Engineering :** Développement de "System Instructions" complexes permettant à l'IA d'expliquer les graphiques, de suggérer des optimisations de planning ou de résumer les historiques de tâches.
- **Bilinguisme :** Détection automatique et réponse en Français ou Anglais selon l'utilisateur.

---

## � Chapitre 5 : Intégration Business Intelligence (Power BI)

Pour les rôles de direction (Admin/Director), l'application intègre un module de **Business Intelligence** :
- **Power BI Embedded :** Intégration sécurisée des tableaux de bord via IFrame et services Angular dédiés.
- **Visualisation des KPIs :** Rentabilité par équipe, taux de complétion des sprints, analyse des variances budgétaires.
- **Filtrage Dynamique :** Capacité de forer dans les données (Drill-down) directement depuis l'ERP.

---

## 💻 Chapitre 6 : Réalisation et Vision Modulaire

### 6.1 Module Gestion de Projet & Gantt
- **Moteur de Gantt Custom :** Développement interne d'une vue chronologique innovante avec regroupement mensuel et coloration par statut (Bleu/Orange/Vert).
- **Kanban Board :** Gestion fluide des flux de travail.
- **Délégation Assistée (AI Assignment) :** Système d'affectation intelligente proposant la personne la plus apte à réaliser une tâche en fonction de critères de disponibilité temps réel.

### 6.2 Module RH & Social : Digitalisation et Présence Live
- **Smart Feedback 360° :** Architecture d'évaluation périodique permettant une analyse multidimensionnelle des performances individuelles.
- **Surveillance de Présence Dynamique :** L'organigramme devient une interface "Live" intégrant des badges d'état **"LIVE"** synchronisés et des animations CSS3 **Pulse**. Ce système permet une visibilité immédiate sur la disponibilité réelle de la force de travail.
- **Moteur d'Inférence de Congés :** Développement d'un algorithme de validation robuste empêchant les collisions de planning (Overlap). Le moteur supporte une granularité par demi-journée et gère automatiquement l'intégrité des données au niveau du Backend.
- **Planification Proactive :** Le système de calendrier intègre un algorithme de "nettoyage" automatique qui détache l'utilisateur de ses tâches opérationnelles lors de l'approbation d'une absence, assurant un plan de charge toujours cohérent.

### 6.3 Module Finance & WorkLog
- **Timesheets (WorkLogs) :** Saisie précise du temps passé par tâche pour impacter directement les calculs de rentabilité financière.

### 6.4 Module Communication (Chat & Notifications)
- **Chat Instantané :** messagerie sécurisée inter-employés.
- **Système de Notifications :** Alertes visuelles et sonores pour chaque événement critique (assignation, rejet de congé).

---

## 🏁 Conclusion Générale
SIMEG ERP ne se contente pas de stocker des données, il les fait vivre grâce au **Chatbot intelligent** et aux **Dashboards BI**. La réussite technique de ce projet réside dans sa capacité à offrir une expérience "tout-en-un" fluide, sécurisée et assistée par l'intelligence artificielle, répondant aux standards les plus élevés de l'ingénierie logicielle actuelle.

---
*Rédigé pour Mohamed Gaith - Projet de Fin d'Études SIMEG ERP - 2026*
