![alt text](image.png)
# République Tunisienne
# Ministère de l'Enseignement Supérieur et de la Recherche Scientifique
# Direction Générale des Études Technologiques
# Institut Supérieur des Études Technologiques

## Projet de Fin d'Études

Présenté en vue de l'obtention du
**Diplôme National de Licence Appliquée en Technologies de l'Informatique**

---

### Sujet :
# Conception et réalisation d'une plateforme ERP intelligente "SIMEG : Integrated Management and Global Evaluation System"

---

**Réalisé par :**
Mohamed Gaith Basly

**Organisme d'accueil :**
VERMEG

**Encadrant Académique :**
[Nom Encadrant Académique]

**Encadrant Professionnel :**
[Nom Encadrant Professionnel]

**Année Universitaire : 2025/2026**

---

# Remerciements

Je tiens à exprimer ma profonde gratitude à mon encadrant professionnel, qui a bien voulu m'accueillir au sein de l'entreprise **VERMEG** et me confier ce projet stimulant. Ses conseils avisés, sa disponibilité et ses encouragements m'ont été d'une aide précieuse tout au long de ce stage.

Je remercie également mon encadrant académique pour son suivi rigoureux, ses orientations et ses critiques constructives qui ont contribué à l'amélioration de la qualité de ce travail.

Mes remerciements s'adressent aussi à tout le personnel de VERMEG pour leur accueil chaleureux et l'environnement de travail stimulant qu'ils m'ont offert.

Enfin, je remercie ma famille et mes amis pour leur soutien moral indéfectible et leurs encouragements constants durant mon parcours académique.

---

# Sommaire

*   **Introduction Générale**
*   **Chapitre 1 : Cadre du projet et contexte**
    *   1. Présentation de l'organisme d'accueil : VERMEG
    *   2. Étude de l'existant et problématique
    *   3. Solution proposée : SIMEG
    *   4. Méthodologie : Scrum
*   **Chapitre 2 : Analyse et Spécification (Sprint 0)**
    *   1. Identification des acteurs
    *   2. Besoins fonctionnels et non-fonctionnels
    *   3. Architecture technique
    *   4. Modèle de données
*   **Chapitre 3 : Gestion des Ressources Humaines et Hiérarchie (Sprint 1)**
    *   1. Authentification et sécurité (JWT)
    *   2. Gestion des utilisateurs et profils
    *   3. Structure organisationnelle
*   **Chapitre 4 : Performance et Développement des Talents (Sprint 2)**
    *   1. Campagnes d'évaluation
    *   2. Assistant IA intégré
    *   3. Gestion des congés et moteur de collision
*   **Chapitre 5 : Gestion de Projets et Opérations (Sprint 3)**
    *   1. Gestion des projets et tâches
    *   2. Support global
*   **Chapitre 6 : Business Intelligence & Reporting Exécutif (Sprint 4)**
    *   1. Stratégie BI et objectifs
    *   2. Modèle de données Power BI
    *   3. Mesures DAX
    *   4. Executive Delivery Cockpit – Page 1 : Vue d'ensemble
    *   5. Page 2 : Analyse de Projets
    *   6. Page 3 : RH & Intelligence des Talents
    *   7. Intégration dans l'application Angular
*   **Conclusion Générale**

---

# Introduction Générale

Dans un environnement économique de plus en plus concurrentiel, la transformation digitale est devenue un levier de performance incontournable pour les entreprises. La gestion efficace des ressources, qu'elles soient humaines ou opérationnelles, nécessite des outils puissants, centralisés et intuitifs.

C'est dans ce contexte que s'inscrit mon projet de fin d'études, réalisé au sein de la société **VERMEG**, leader mondial des solutions logicielles pour le secteur bancaire et de l'assurance. Le projet, intitulé **SIMEG (Integrated Management and Global Evaluation System)**, consiste en la conception et le développement d'une plateforme ERP (Enterprise Resource Planning) modulaire destinée à optimiser les processus internes de l'entreprise.

L'objectif principal est de fournir une solution intégrée couvrant :
*   La **gestion des ressources humaines** (congés, performances, organigramme hiérarchique).
*   La **gestion opérationnelle de projets** (suivi des tâches, équipes, délais).
*   L'**aide à la décision exécutive** via un module Power BI avancé intégré directement dans l'application.
*   Un **assistant IA** agentique pour la suggestion intelligente de ressources.

Ce rapport retrace les différentes étapes de réalisation, de l'analyse des besoins à la mise en œuvre technique, en suivant la méthodologie agile **Scrum** structurée en 4 sprints.

---

# Chapitre 1 : Cadre du projet et Orientations Stratégiques

## 1. Organisme d'accueil : VERMEG
VERMEG est un leader mondial de l'édition de logiciels financiers, spécialisé dans les solutions de gestion de titres, de conformité (Solvency II, IFRS 17) et de reporting réglementaire. Présente dans plus de 30 pays, l'entreprise se distingue par sa capacité à digitaliser des processus complexes pour les banques et assureurs.

## 2. Étude de l'existant et Problématique
Malgré une excellence opérationnelle reconnue, la gestion interne des ressources chez VERMEG souffrait d'une fragmentation des outils :

| Vecteur | Outils existants | Limites identifiées |
|---|---|---|
| **Opérations** | Jira, Chronos | Silos de données, reporting manuel sous Excel |
| **RH** | SIRH Legacy | Déconnexion totale des réalités projets |
| **Collaboration** | MS Teams | Absence de centralisation des indicateurs de performance |

**Enjeux critiques :**
*   **Dette de visibilité** : Difficulté à anticiper l'impact des absences sur les jalons critiques.
*   **Subjectivité des évaluations** : Manque de métriques objectives corrélant performance et résultats projets.
*   **Charge administrative** : Reporting BI manuel chronophage et sujet aux erreurs.

## 3. Solution : SIMEG (Integrated Management & Global Evaluation)
SIMEG propose une rupture technologique en centralisant les flux RH et Opérationnels au sein d'une plateforme **data-driven** unifiée. Ses piliers sont l'automatisation, l'intelligence contextuelle (IA) et le pilotage analytique (BI).

## 4. Méthodologie : Scrum & Agilité
Le projet a été piloté suivant le framework **Scrum**, structuré en sprints de 3 semaines pour garantir une boucle de feedback courte et une livraison incrémentale :

| Itération | Focus Opérationnel |
|---|---|
| **Sprint 0** | Modélisation, Architecture & Infrastructure Logicielle |
| **Sprint 1** | **Core HR** : Sécurité JWT, Organigramme & Presence Heartbeat |
| **Sprint 2** | **Talent Management** : AI-Assistant (RAG), Évaluations & Congés |
| **Sprint 3** | **Operations** : SIMEG-Flex Projects, Kanban & Finance |
| **Sprint 4** | **Executive BI** : Power BI Embedded & Delivery Cockpit |

---

# Chapitre 2 : Sprint 0 – Préparation des bases du projet

## 1. Spécification des Exigences
Le système doit répondre à des besoins critiques de gouvernance et d'opérabilité.

### 1.1 Identification des acteurs
SIMEG segmente l'accès aux données via un système de permissions granulaire (RBAC) :
*   **Administrateur & RH** : Pilotage stratégique, gestion des carrières et configuration système.
*   **Manager / Director** : Supervision des équipes, validation des flux de congés et santé des projets.
*   **Collaborateur** : Gestion autonome des tâches (Kanban) et de l'auto-évaluation.

### 1.2 Besoins Non-Fonctionnels (Qualité de service)
*   **Sécurité** : Chiffrement BCrypt des mots de passe, signature JWT symétrique.
*   **Performance** : Inférence IA via Groq (<500ms) et DirectQuery Power BI pour le temps réel.
*   **Résilience** : Gestion de la robustesse (Null Safety) pour prévenir les interruptions de service.
*   **UX Premium** : Design systémique basé sur la police Poppins et Angular Material.

## 2. Architecture Logicielle
SIMEG repose sur une architecture **Fullstack découplée** assurant scalabilité et maintenabilité.

### 2.1 Stack Technologique
*   **Frontend** : Angular 17+ (Architecture Standalone), RxJS pour la gestion des flux asynchrones.
*   **Backend** : Spring Boot 3+ (Java 17), JPA/Hibernate pour l'abstraction de la base de données.
*   **Data & Intelligence** : MySQL pour le stockage persistant, Groq (Llama 3) pour l'IA, Power BI Service pour l'analytique.

### 2.2 Architecture Système

L'architecture suit le patron **MVC** côté backend et **Component-based** côté frontend :

```
[Client Angular] ──HTTPS──► [Spring Boot API :8082]
                                    │
                    ┌───────────────┼───────────────┐
                    ▼               ▼               ▼
              [MySQL :3306]   [Redis Cache]   [Groq AI API]
                    │
              [Power BI Service]
              (DirectQuery via MySQL)
```

## 3. Modèle de données

Le modèle de données relationnel de SIMEG se structure autour de 8 entités principales :

| Entité | Champs clés | Relations |
|---|---|---|
| `Utilisateur` | id, nom, prenom, type, departement, salaire, dateEmbauche | 1─* Tache, 1─* LeaveRequest, 1─* Evaluation |
| `Equipe` | id, nom, departement, domaine, chef_id | 1─* Projet, *─* Utilisateur |
| `Projet` | id, projectName, status, progress, startDate, endDate, team_id | 1─* Tache |
| `Tache` | id, nom, status, priority, progress, cost, dateFin | *─* Utilisateur (membres) |
| `Evaluation` | id, scoreGlobal, type, status, dateEvaluation | *─1 Utilisateur |
| `LeaveRequest` | id, leaveType, startDate, endDate, status | *─1 Utilisateur |
| `PerformanceObjective` | id, kpi, goals, timing | *─1 Evaluation |
| `Presence` | id, presenceStatus | *─1 Utilisateur |

---

# Chapitre 3 : Sprint 1 – Capital Humain & Presence Heartbeat

## 1. Sécurité Accès & Trust Architecture
La fondation de SIMEG repose sur une sécurisation rigoureuse via **Spring Security 6** et **JWT**. Le système implémente une isolation stricte des données (RBAC), garantissant que seuls les profils RH ou Direction accèdent aux indicateurs sensibles (salaires, évaluations).

## 2. Real-time Heartbeat (Moteur de Présence)
L'innovation majeure du Sprint 1 est l'abandon des modèles de simulation au profit d'une **détection temps réel** basée sur le `PresenceRepository`.

### 2.1 Algorithme de détection journalière
Lors de la récupération des données de l'organigramme, le backend interroge dynamiquement la table `presence` :
*   🟢 **Online** : Pointage confirmé pour la date du jour (`LocalDate.now()`). Animation CSS3 par pulsation active.
*   🟡 **Away** : Utilisateur actif en base mais sans enregistrement de présence journalier.
*   ⚪ **Offline** : Compte inactif ou absence de session.

### 2.2 Capacity Ratios (Indicateurs de Capacité)
L'organigramme hiérarchique agrège ces statuts pour offrir aux managers une vision instantanée de la **force de production disponible** par branche, facilitant l'ajustement tactique des ressources sans communication manuelle répétitive.

---

# Chapitre 4 : Sprint 2 – Talent Management & Assistant IA Agentique

## 1. Développement des Talents (Performance)
Mise en place d'un cycle d'excellence basé sur des **campagnes d'évaluation multidimensionnelles**. Les scores (1-5) sont stockés avec une haute précision pour alimenter les moteurs de calcul DAX de la Business Intelligence.

## 2. Architecture IA : RAG & Llama 3
SIMEG intègre un assistant IA contextuel basé sur **Llama 3 (via Groq Cloud)**. L'innovation réside dans l'utilisation du paradigme **RAG (Retrieval-Augmented Generation)**.

### 2.1 Hyper-Contexte & Inférence
Avant chaque interaction, le système "injecte" un contexte dynamique contenant :
*   Les soldes de congés réels.
*   La charge de travail as-is (tâches en cours).
*   L'historique des performances.
Cela garantit des réponses **Data-driven** et élimine tout risque d'hallucination métier.

### 2.2 Smart Task Suggestion
L'IA propose le collaborateur idéal pour une tâche en analysant trois piliers : la **charge accumulée (Workload)**, la **disponibilité réelle (Presence)** et l'**adéquation du profil (Poste/Skills)**.

## 3. Gestion des Congés & Leave Collision Engine
Le module de congés intègre un **moteur de détection de collision** à la demi-journée. En cas de chevauchement avec des tâches critiques, le système suggère automatiquement des plans de réassignation via l'assistant IA, assurant la continuité opérationnelle des projets.

---

# Chapitre 5 : Sprint 3 – Administration de Projets et Opérations

## 1. Moteur SIMEG-Flex pour les Projets
Le module de projet a été conçu pour l'agilité avec le moteur **SIMEG-Flex** :
*   **Workflow Granulaire** : Suivi de progression en temps réel (`progress%`) indépendant des jalons rigides.
*   **Gestion Kanban Pro** : Un tableau de bord visuel permet d'orchestrer les tâches par priorités (`HIGH`, `MEDIUM`, `LOW`) avec assignation de collaborateurs.
*   **Héritage financier** : Chaque tâche est valorisée par un coût journalier (`dailyRate`) permettant un calcul automatique de la rentabilité projetée.

## 2. Robustesse Logicielle & Resilience
Pour garantir une stabilité "Enterprise-ready", SIMEG implémente des mécanismes de protection avancés :
*   **Null Safety Strategy** : Sécurisation systématique des identifiants et des réponses d'APIs tierces (OpenAI/Groq) pour prévenir les interruptions de service.
*   **Intégrité Référentielle** : Moteur de suppression sécurisé des projets (via `ProjectHistoryRepository`), garantissant une base de données MySQL sans orphelins.
*   **Data Consistency** : Résolution des problématiques de désérialisation JSON sur les types complexes pour assurer la fluidité des transferts API.

## 2. Support Global

Système de réclamations permettant aux utilisateurs de signaler des problèmes ou demander de l'assistance depuis la plateforme, avec workflow de traitement.

---

# Chapitre 6 : Sprint 4 – Executive Business Intelligence & Delivery Cockpit

## 1. Vision Stratégique BI
Le module BI de SIMEG n'est pas un simple outil de reporting, mais un véritable **Delivery Cockpit** permettant de transformer la donnée brute en intelligence décisionnelle. L'intégration de **Power BI Embedded** au sein d'Angular permet une immersion totale dans les indicateurs sans rupture d'expérience utilisateur.

**Piliers du pilotage :**
*   **Visibilité à 360°** : Santé financière, temporelle et humaine des projets.
*   **Data-Driven Leadership** : Aide à l'arbitrage des priorités via les métriques réelles.
*   **Automatisation Reporting** : Suppression des rapports manuels Excel.

## 2. Modèle de données Power BI

La connexion entre Power BI Desktop et la base MySQL `data_simeg` (localhost:3306) est établie via le connecteur **MySQL natif de Power BI** en mode **DirectQuery** pour garantir une analyse en temps réel.

### 2.1 Tables importées

| Table MySQL | Rôle dans le modèle BI |
|---|---|
| `utilisateur` | Dimension principale pour l'analyse RH |
| `equipe` | Dimension équipe / département |
| `projet` | Fait principal pour l'analyse de projets |
| `tache` | Fait granulaire pour l'analyse des tâches |
| `evaluation` | Fait pour l'analyse de performance |
| `leave_requests` | Fait pour l'analyse des absences |
| `performance_objective` | Détail des objectifs individuels |
| `equipe_membres` | Table de jonction (relation N-N) |

### 2.2 Schéma relationnel Power BI

Les relations suivantes sont définies dans la vue **Model View** de Power BI :

```
utilisateur[id] ──(1:*)──► leave_requests[requester_id]
utilisateur[id] ──(1:*)──► evaluation[evalue_id]
utilisateur[id] ──(1:*)──► evaluation[evaluateur_id]
equipe[id]      ──(1:*)──► projet[team_id]
projet[id]      ──(1:*)──► tache[projet_id]
evaluation[id]  ──(1:*)──► performance_objective[evaluation_id]
equipe_membres  ──(N:N)──► utilisateur / equipe
```

## 3. Mesures DAX

Un ensemble de **mesures DAX** est créé dans une table dédiée `Measures` pour centraliser la logique métier :

### Mesures Projet
```dax
Total Projects = COUNTROWS(projet)

Active Projects =
CALCULATE(COUNTROWS(projet),
    projet[status] IN {"Active","ACTIVE","IN_PROGRESS","OPEN"})

Projects Done =
CALCULATE(COUNTROWS(projet),
    projet[status] = "CLOSED")

Project Completion Rate =
DIVIDE([Projects Done], [Total Projects], 0) * 100

Overdue Projects =
CALCULATE(COUNTROWS(projet),
    projet[endDate] < TODAY(),
    projet[status] <> "CLOSED")
```

### Mesures Tâches
```dax
Total Tasks = COUNTROWS(tache)

Task Completion % = 
VAR TotalT = [Total Tasks]
VAR ResolvedT = CALCULATE(COUNTROWS(tache), tache[status] = "RESOLVED")
RETURN IF(ISBLANK(TotalT), 0, DIVIDE(ResolvedT, TotalT, 0)) + 0

Task Velocity = 
VAR Comp = [Task Completion %]
RETURN IF(Comp = 1, "✅ Completed", IF(Comp = 0, "🚀 Not Started", FORMAT(Comp, "0%")))

Critical Tasks =
CALCULATE(COUNTROWS(tache),
    UPPER(tache[priority]) = "HIGH",
    tache[status] <> "RESOLVED")

Overdue Tasks =
CALCULATE(COUNTROWS(tache),
    tache[dateFin] < TODAY(),
    tache[status] <> "RESOLVED")

Total Cost = SUM(tache[cost])
```

### Mesures RH & Talents
```dax
Total Headcount = 
COUNTROWS(FILTER(utilisateur, utilisateur[status] = TRUE()))

Turnover Rate % = 
VAR TotalU = COUNTROWS(utilisateur)
VAR InactiveU = COUNTROWS(FILTER(utilisateur, utilisateur[status] = FALSE()))
RETURN IF(TotalU > 0, DIVIDE(InactiveU, TotalU, 0) * 100, 0)

Avg Performance = AVERAGE(evaluation[scoreGlobal])

Latest Score = 
VAR UserID = utilisateur[id]
VAR LatestEval = MAXX(FILTER(evaluation, evaluation[evalueId] = UserID), evaluation[date_evaluation])
RETURN MAXX(FILTER(evaluation, evaluation[evalueId] = UserID && evaluation[date_evaluation] = LatestEval), evaluation[score_global])

Pending Leaves = CALCULATE(COUNTROWS(leave_requests), leave_requests[status] = "PENDING")

Active Leaves Today = 
CALCULATE(COUNTROWS(leave_requests),
    leave_requests[status] = "APPROVED" &&
    leave_requests[start_date] <= TODAY() &&
    leave_requests[end_date] >= TODAY())

Presence Rate Today = 
VAR TotalActive = COUNTROWS(FILTER(utilisateur, utilisateur[status] = TRUE()))
VAR OnLeave = [Active Leaves Today]
RETURN IF(TotalActive > 0, DIVIDE(TotalActive - OnLeave, TotalActive, 0) * 100, 0)
```

### 3.1 Moteur de Statut Intelligent (Logique métier)

L'une des innovations majeures de cette intégration BI est la migration du **moteur de calcul de santé des projets** du code Java (Backend) vers le langage **DAX** (Power BI). Cette transition permet un calcul en temps réel et une visualisation dynamique sans surcharge du serveur applicatif.

Le statut intelligent (`Project Health Status`) est calculé dynamiquement pour chaque projet selon la logique suivante :

```dax
Project Health Status = 
VAR OverdueTasks = [Overdue Tasks]
VAR Progress = [Project Progress %]
VAR ProjectIsOverdue = projet[endDate] < TODAY()
VAR HasIncomplete = [Total Tasks] - [Tasks Done] > 0

RETURN
SWITCH(TRUE(),
    -- Cas 1 : Alerte Critique (Tâches en retard ou Date de fin dépassée)
    OverdueTasks > 0 || (ProjectIsOverdue && HasIncomplete), "❗ AT-RISK",
    
    -- Cas 2 : Projet Terminée (100% de complétion)
    Progress = 1, "✅ COMPLETED",
    
    -- Cas 3 : En bonne voie (Progression >= 75% ou activité en cours)
    Progress >= 0.75, "🔹 ON-TRACK",
    
    -- Cas 4 : Retard de démarrage / Faible activité
    "🔸 BEHIND"
)
```

Cette logique permet d'automatiser les alertes visuelles dans le **Executive Delivery Cockpit**, remplaçant avantageusement l'ancien écran statique par un système de monitoring proactif.

---

## 4. Executive Delivery Cockpit – Page 1 : Vue d'ensemble

![Executive Delivery Cockpit - Page 1](file:///C:/Users/mgbasly/.gemini/antigravity/brain/4c14cfd5-6289-49ac-a797-a444036aa884/media__1772645207191.png)

### Zone 1 — En-tête Corporate
Un bandeau supérieur reprenant l'identité visuelle SIMEG / Vermeg : logo `/SIMEG` en blanc, logo `/vermeg` en rouge sur fond sombre `#111827`.

### Zone 2 — Scorecards Executive (État au 05/03/2026)
Cinq cartes de métriques stratégiques offrant une lecture instantanée :

| Indicateur | Valeur Actuelle | Signification |
|---|---|---|
| **Total Projects** | 11 | Portefeuille global de projets enregistrés |
| **Active Projects** | 9 | Projets en cours d'exécution |
| **Projects Done** | 1 | Projets ayant atteint le statut `CLOSED` |
| **Task Completion** | 0.26 % | Taux de complétion global sur l'ensemble des tâches |
| **Critical Tasks** | 9 | Tâches prioritaires (`HIGH`) non encore résolues |

### Zone 3 — Visualisations Analytiques & Nouveaux Gadgets
*   **Donut Chart « Project Status Breakdown »** : Visualisation de la santé du portefeuille. 73% des projets sont en statut `ACTIVE`, tandis que les statuts `OPEN`, `CLOSED` et `ON HOLD` représentent chacun 9%.
*   **Workload by Priority (New)** : Nouveau graphique en barres empilées permettant d'identifier immédiatement les goulots d'étranglement sur les tâches prioritaires (`HIGH`/`CRITICAL`).
*   **Tasks in Progress Distribution (New)** : Analyse de la répartition des tâches actives par équipe pour optimiser l'allocation des ressources.
*   **Bar Chart « Task Pipeline »** : Répartition granulaire des tâches. On observe un volume important de tâches `OPEN`, suivies par les tâches `IN_PROGRESS`, témoignant d'une activité intense en début de cycle.

### Zone 4 — Table de Pilotage Détaillée (Enrichie)
Grille interactive permettant un forage (drill-down) par projet :
*   **Colonnes** : Nom du projet, Équipe assignée, Statut (indicateur visuel coloré), **Health** (nouveau), Deadline, Task Completion %.
*   **Colonne « Health » (Nouveau)** : Indicateur de santé intelligent calculé via la mesure DAX `Project Health Status`, affichant des badges colorés conditionnels :
    *   🔴 **AT-RISK** : Tâches en retard détectées ou date de fin du projet dépassée.
    *   🟢 **COMPLETED** : 100% des tâches résolues.
    *   🔵 **ON-TRACK** : Progression ≥ 75% ou activité en cours.
    *   🟠 **BEHIND** : Faible activité ou retard de démarrage.
    Cette logique reproduit et améliore l'ancien moteur de monitoring de projets (anciennement `/Progress`) directement dans le dashboard BI, offrant une vue centralisée et temps réel.
*   **Indicateurs de Performance** : 
    *   **Task Completion %** : Barre de progression horizontale avec indicateurs d'état.
    *   **Task Velocity** : Pourcentage textuel calculé par la mesure DAX.
*   **Filtres dynamiques** : Slicers intégrés pour filtrage par Projet, Statut, Équipe ou Plage de dates de fin (Deadline range).

## 5. Page 2 : Analyse de Projets

![Page 2 - Project Analytics](file:///C:/Users/mgbasly/.gemini/antigravity/brain/4c14cfd5-6289-49ac-a797-a444036aa884/simeg_page2_project_analytics_final_1772709350529.png)

Page dédiée à l'analyse approfondie du portefeuille de projets :
*   5 cartes de métriques : Total Tasks, Tasks Done, In Progress, Overdue Tasks, Total Cost.
*   **Line chart** : Évolution du volume de tâches par mois (createdAt).
*   **Stacked bar** : Tâches par priorité × statut.
*   **Treemap** : Tâches par projet (volume et taux de complétion).
*   **Matrix heatmap** : Croisement Projet × Statut de tâche.

## 6. Page 3 : RH & Intelligence des Talents

![Page 3 - HR Intelligence](file:///C:/Users/mgbasly/.gemini/antigravity/brain/4c14cfd5-6289-49ac-a797-a444036aa884/simeg_page3_hr_intelligence_final_1772758161733.png)

Cette page offre une vision analytique du capital humain de VERMEG :
*   **KPIs Stratégiques** : Suivi du Headcount actif, du taux de rotation (Turnover) et du score de performance moyen.
*   **Analytics de Performance** : Graphique de distribution identifiant la répartition des talents (Excellent, Good, Average).
*   **Recruitment Pipeline** : Analyse des étapes de conversion des candidats, du screening à l'embauche.
*   **Grille de Pilotage RH** : Table interactive croisant l'employé, son département (badge coloré), son rôle et son dernier score d'évaluation calculé via DAX.

## 7. Page 4 : Leave Management & Operations (Nouveau)

![Page 4 - Leave Management](file:///C:/Users/mgbasly/.gemini/antigravity/brain/4c14cfd5-6289-49ac-a797-a444036aa884/leave_management_pbi_mockup_1772823459774.png)

Indispensable pour la planification opérationnelle, cette page permet de :
*   **Monitorer la Capacité** : Visualisation en temps réel des employés absents ("Active Leaves Today") et du taux de présence global.
*   **Gérer les Flux de Validation** : Suivi des demandes en attente de traitement par le management ou les RH.
*   **Analyser les Tendances** : Graphique en aires (Area Chart) montrant l'évolution des congés approuvés vs en attente sur l'année.
*   **Registre de Détails** : Table complète listant chaque demande avec son type (Annuel, Maladie, Télétravail) et son statut visuel (Status Pills Vert/Ambre/Rouge).

## 8. Intégration dans l'application Angular

Le rapport Power BI est intégré directement dans le composant `HomeComponent` via un **iframe sécurisé** :

```typescript
// home.component.ts
initBIDashboard(): void {
    const rawUrl = 'https://app.powerbi.com/reportEmbed'
        + '?reportId=11f93add-dff3-4712-bacd-719ab6745ae7'
        + '&autoAuth=true'
        + '&ctid=4a78f2c0-297f-426d-b09f-5986924d38e7'
        + '&filterPaneEnabled=false'
        + '&navContentPaneEnabled=false';
    this.powerBiUrl = this.sanitizer.bypassSecurityTrustResourceUrl(rawUrl);
}
```

L'accès au rapport est conditionné au rôle de l'utilisateur (Managers, Directors, Admins, RH uniquement), via la méthode `canManage()`. Le dashboard natif ECharts (performance, engagement) reste accessible aux collaborateurs pour une expérience personnalisée.

## 9. Dashboards Natifs (ECharts) – Home Page Data-Driven

En complément des rapports Power BI, l'application SIMEG intègre des widgets analytiques natifs développés avec **ECharts** pour offrir une réactivité maximale sur la page d'accueil (`HomeComponent`). Ces outils ont été raffinés pour être **100% basés sur les données réelles** de la base de données, éliminant toute forme de simulation.

### 9.1 KPI Scorecards Premium
Les cartes de scores exécutives (Active Workforce, Active Projects, Active Teams) utilisent désormais des algorithmes de filtrage temps réel :
*   **Workforce** : Calculé sur `users.filter(status === true)`.
*   **Projects** : Basé sur le moteur de statut `IN_PROGRESS` / `STARTED`.
*   **Teams** : Uniquement les équipes marquées comme `Activated`.

### 9.2 Performance Distribution & No-Data Awareness
Le widget de performance a été sécurisé pour gérer les contextes de démarrage de projet :
*   **Logique réelle** : Agrégation des scores globaux (1-5) depuis le module d'évaluation.
*   **Gestion du cycle de vie** : Intégration d'un état "No evaluation data" professionnel, guidant l'utilisateur vers le module RH pour initier les premières sessions d'évaluation si le dashboard est vide.

### 9.3 Real-time Engagement (Graphique à Barres)
Ce graphique permet au management de monitorer la disponibilité des collaborateurs en temps réel :
*   **Indicateurs clés** :
    *   **Online** : Nombre d'employés actuellement actifs sur la plateforme (basé sur le `status` de l'entité `Utilisateur`).
    *   **Inactive** : Estimation des utilisateurs connectés mais sans interaction majeure.
    *   **Offline** : Collaborateurs non connectés.
*   **Objectif** : Optimiser la gestion de la capacité et identifier les périodes de forte charge opérationnelle.

---

# Conclusion Générale

Le projet **SIMEG** a permis de concevoir et de réaliser une plateforme ERP complète, moderne et intelligente, répondant aux besoins stratégiques de **VERMEG** en matière de gestion opérationnelle et de pilotage par les données.

## Bilan technique et Robustesse
L'architecture de SIMEG a été conçue pour répondre aux standards de production de VERMEG, en mettant l'accent sur la sécurité (JWT), la résilience (moteur de repli IA) et l'intégrité des données.

| Module | Technologies | Statut |
|---|---|---|
| Authentification & Sécurité | Spring Security 6, JWT | ✅ Livré |
| Gestion RH & Organigramme | Angular 17, Spring Boot 3, MySQL | ✅ Livré |
| Performances & Évaluations | Angular Material, ECharts | ✅ Livré |
| Congés & Moteur de collision | Java 17, Spring Boot | ✅ Livré |
| Gestion de Projets & Tâches | Kanban, Angular, Spring | ✅ Livré |
| Assistant IA | Llama 3 / Groq API | ✅ Livré |
| Business Intelligence | Power BI, DAX, MySQL Connector | ✅ Livré |
| Dashboard Exécutif Angular | Angular, ECharts, Power BI Embedded | ✅ Livré |

## Apports personnels et Ingénierie
Ce projet a représenté une opportunité exceptionnelle pour développer des compétences d'ingénieur fullstack, nécessitant une maîtrise complète du cycle de vie logiciel, de la modélisation à l'IA.

*   **Architecture Fullstack** : Conception d'une API REST robuste avec Angular en SPA.
*   **Business Intelligence** : Modélisation dimensionnelle, DAX, Power BI Service.
*   **Intelligence Artificielle** : Intégration d'agents LLM avec conscience contextuelle (RAG).
*   **Gestion de projet Agile** : Pilotage en sprints, backlog, rétrospectives.

## Perspectives d'évolution

*   Enrichissement du module BI avec des prédictions ML (alertes de retard de projets).
*   Développement d'une **version mobile** (Angular Ionic).
*   Intégration complète **Azure AD SSO** pour les comptes `@vermeg.com`.
*   Module de **facturation client** basé sur les données de coût des tâches.
*   Export PDF automatique des rapports exécutifs Power BI.
