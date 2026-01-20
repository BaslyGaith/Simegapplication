# Guide Complet : Créer le Diagramme de Classes SIMEG sur Lucidchart

## 🚀 Étape 1 : Préparation Lucidchart

1. **Aller sur** https://www.lucidchart.com/pages
2. **Créer un compte gratuit** (ou se connecter)
3. **Cliquer sur** "+ Nouveau" → "Diagramme UML"
4. **Choisir** "Diagramme de classes UML"
5. **Nommer le document** : "SIMEG_ERP_Architecture_Complète"

---

## 📦 Étape 2 : Organisation par Packages (Zones)

### Créer 5 packages colorés :

1. **Core Business** (Couleur : Bleu #667EEA)
2. **Task Management** (Couleur : Vert #48BB78)
3. **HR & Performance** (Couleur : Orange #ED8936)
4. **Infrastructure** (Couleur : Violet #9F7AEA)
5. **Énumérations** (Couleur : Jaune #FBD38D)

**Comment créer un package dans Lucidchart :**
- Dans la bibliothèque UML à gauche, glisser "Package"
- Double-cliquer pour renommer
- Clic droit → "Propriétés" → Changer la couleur de fond

---

## 🏢 Package 1 : CORE BUSINESS (3 classes)

### Classe : Utilisateur
```
┌────────────────────────────────────┐
│         <<Entity>>                 │
│         Utilisateur                │
├────────────────────────────────────┤
│ - id: Long                         │
│ - nom: String                      │
│ - prenom: String                   │
│ - email: String                    │
│ - password: String                 │
│ - poste: String                    │
│ - departement: String              │
│ - phone: String                    │
│ - address: String                  │
│ - dateNaissance: LocalDate         │
│ - dateEmbauche: LocalDate          │
│ - salaire: Double                  │
│ - profileImage: String             │
│ - annualLeaveBalance: Double       │
│ - sickLeaveBalance: Double         │
│ - status: boolean                  │
│ - type: TypeUser                   │
├────────────────────────────────────┤
│ + login(): void                    │
│ + logout(): void                   │
│ + updateProfile(): void            │
│ + requestLeave(): LeaveRequest     │
└────────────────────────────────────┘
```

### Classe : Equipe
```
┌────────────────────────────────────┐
│         <<Entity>>                 │
│         Equipe                     │
├────────────────────────────────────┤
│ - id: long                         │
│ - nom: String                      │
│ - status: String                   │
│ - domaine: String                  │
│ - departement: Departement         │
│ - creationDate: LocalDate          │
│ - deleted: boolean                 │
│ - nonRemovable: boolean            │
├────────────────────────────────────┤
│ + addMembre(Utilisateur): void     │
│ + removeMembre(Utilisateur): void  │
│ + assignProject(Projet): void      │
└────────────────────────────────────┘
```

### Classe : Projet
```
┌────────────────────────────────────┐
│         <<Entity>>                 │
│         Projet                     │
├────────────────────────────────────┤
│ - id: long                         │
│ - projectName: String              │
│ - projectDesc: String              │
│ - status: String                   │
│ - nonRemovable: boolean            │
│ - startDate: LocalDateTime         │
│ - endDate: Date                    │
├────────────────────────────────────┤
│ + addTask(Tache): void             │
│ + updateStatus(String): void       │
│ + calculateProgress(): int         │
└────────────────────────────────────┘
```

---

## 📋 Package 2 : TASK MANAGEMENT (4 classes)

### Classe : Tache
```
┌────────────────────────────────────┐
│         <<Entity>>                 │
│         Tache                      │
├────────────────────────────────────┤
│ - id: long                         │
│ - nom: String                      │
│ - description: String              │
│ - status: TacheStatus              │
│ - progress: int                    │
│ - priority: String                 │
│ - supportRequestType: SupportType  │
│ - isSupportRequest: boolean        │
│ - dailyRate: Double                │
│ - cost: Double                     │
│ - pricingModel: PricingModel       │
│ - billable: Boolean                │
│ - dateDebut: LocalDate             │
│ - dateFin: LocalDate               │
│ - createdAt: LocalDateTime         │
│ - updatedAt: LocalDateTime         │
├────────────────────────────────────┤
│ + updateProgress(int): void        │
│ + addSubtask(SousTache): void      │
│ + calculateCost(): Double          │
└────────────────────────────────────┘
```

### Classe : SousTache
```
┌────────────────────────────────────┐
│         <<Entity>>                 │
│         SousTache                  │
├────────────────────────────────────┤
│ - id: long                         │
│ - text: String                     │
│ - isChecked: boolean               │
│ - updated: Date                    │
├────────────────────────────────────┤
│ + toggle(): void                   │
└────────────────────────────────────┘
```

### Classe : Commentaire
```
┌────────────────────────────────────┐
│         <<Entity>>                 │
│         Commentaire                │
├────────────────────────────────────┤
│ - id: long                         │
│ - text: String                     │
│ - createdAt: LocalDateTime         │
├────────────────────────────────────┤
│ + edit(String): void               │
└────────────────────────────────────┘
```

### Classe : TacheHistory
```
┌────────────────────────────────────┐
│         <<Entity>>                 │
│         TacheHistory               │
├────────────────────────────────────┤
│ - id: Long                         │
│ - action: String                   │
│ - description: String              │
│ - timestamp: LocalDateTime         │
└────────────────────────────────────┘
```

---

## 👥 Package 3 : HR & PERFORMANCE (6 classes)

### Classe : Evaluation
```
┌────────────────────────────────────┐
│         <<Entity>>                 │
│         Evaluation                 │
├────────────────────────────────────┤
│ - id: Long                         │
│ - titre: String                    │
│ - type: EvaluationType             │
│ - dateEvaluation: LocalDate        │
│ - scoreGlobal: Integer             │
│ - commentaires: String             │
│ - objectifsAtteints: String        │
│ - pointsAmeliorer: String          │
│ - status: EvaluationStatus         │
│ - dateCreation: LocalDate          │
└────────────────────────────────────┘
```

### Classe : Objectif
```
┌────────────────────────────────────┐
│         <<Entity>>                 │
│         Objectif                   │
├────────────────────────────────────┤
│ - id: Long                         │
│ - titre: String                    │
│ - description: String              │
│ - dateDebut: LocalDate             │
│ - dateFin: LocalDate               │
│ - progressPercentage: Integer      │
│ - status: ObjectifStatus           │
│ - priorite: ObjectifPriorite       │
│ - dateCreation: LocalDate          │
├────────────────────────────────────┤
│ + updateProgress(int): void        │
│ + complete(): void                 │
└────────────────────────────────────┘
```

### Classe : Feedback360
```
┌────────────────────────────────────┐
│         <<Entity>>                 │
│         Feedback360                │
├────────────────────────────────────┤
│ - id: Long                         │
│ - reviewCycle: String              │
│ - status: FeedbackStatus           │
│ - dueDate: LocalDate               │
│ - competencies: String             │
│ - createdAt: LocalDateTime         │
│ - closedAt: LocalDateTime          │
├────────────────────────────────────┤
│ + requestFeedback(): void          │
│ + close(): void                    │
└────────────────────────────────────┘
```

### Classe : FeedbackResponse
```
┌────────────────────────────────────┐
│         <<Entity>>                 │
│         FeedbackResponse           │
├────────────────────────────────────┤
│ - id: Long                         │
│ - respondentType: RespondentType   │
│ - ratingsJson: String              │
│ - strengths: String                │
│ - improvements: String             │
│ - submittedAt: LocalDateTime       │
│ - isAnonymous: Boolean             │
└────────────────────────────────────┘
```

### Classe : LeaveRequest
```
┌────────────────────────────────────┐
│         <<Entity>>                 │
│         LeaveRequest               │
├────────────────────────────────────┤
│ - id: Long                         │
│ - leaveType: LeaveType             │
│ - startDate: LocalDate             │
│ - endDate: LocalDate               │
│ - reason: String                   │
│ - status: LeaveRequestStatus       │
│ - rejectionReason: String          │
│ - createdAt: LocalDateTime         │
│ - approvalDate: LocalDateTime      │
│ - attachmentPath: String           │
│ - hoursPerDay: Integer             │
├────────────────────────────────────┤
│ + approve(): void                  │
│ + reject(String): void             │
└────────────────────────────────────┘
```

### Classe : Presence
```
┌────────────────────────────────────┐
│         <<Entity>>                 │
│         Presence                   │
├────────────────────────────────────┤
│ - id: long                         │
│ - presence: boolean                │
│ - date: LocalDate                  │
└────────────────────────────────────┘
```

---

## 🔧 Package 4 : INFRASTRUCTURE (6 classes)

### Classe : Depense
```
┌────────────────────────────────────┐
│         <<Entity>>                 │
│         Depense                    │
├────────────────────────────────────┤
│ - id: long                         │
│ - description: String              │
│ - amount: double                   │
│ - date: LocalDate                  │
│ - status: DepenseStatus            │
│ - comment: String                  │
├────────────────────────────────────┤
│ + approve(): void                  │
│ + reject(): void                   │
└────────────────────────────────────┘
```

### Classe : Message
```
┌────────────────────────────────────┐
│         <<Entity>>                 │
│         Message                    │
├────────────────────────────────────┤
│ - id: Long                         │
│ - content: String                  │
│ - timestamp: Long                  │
├────────────────────────────────────┤
│ + send(): void                     │
│ + markAsRead(): void               │
└────────────────────────────────────┘
```

### Classe : Notification
```
┌────────────────────────────────────┐
│         <<Entity>>                 │
│         Notification               │
├────────────────────────────────────┤
│ - id: Long                         │
│ - message: String                  │
│ - type: String                     │
│ - read: boolean                    │
│ - createdAt: LocalDateTime         │
├────────────────────────────────────┤
│ + markAsRead(): void               │
└────────────────────────────────────┘
```

### Classe : NotificationSettings
```
┌────────────────────────────────────┐
│         <<Entity>>                 │
│      NotificationSettings          │
├────────────────────────────────────┤
│ - id: Long                         │
│ - emailNotificationsEnabled: bool  │
│ - pushNotificationsEnabled: bool   │
│ - taskNotificationsEnabled: bool   │
│ - projectNotificationsEnabled: bool│
│ - teamNotificationsEnabled: bool   │
└────────────────────────────────────┘
```

### Classe : EquipeHistorique
```
┌────────────────────────────────────┐
│         <<Entity>>                 │
│       EquipeHistorique             │
├────────────────────────────────────┤
│ - id: long                         │
│ - type: TypeHistoriqueEquipe       │
│ - action: String                   │
│ - date: Date                       │
│ - acteur: String                   │
└────────────────────────────────────┘
```

### Classe : ProjetHistorique
```
┌────────────────────────────────────┐
│         <<Entity>>                 │
│       ProjetHistorique             │
├────────────────────────────────────┤
│ - id: long                         │
│ - type: TypeHistoriqueProjet       │
│ - action: String                   │
│ - date: Date                       │
│ - acteur: String                   │
└────────────────────────────────────┘
```

---

## 📊 Package 5 : ÉNUMÉRATIONS (16 enums)

**Créer chaque enum avec le stéréotype <<enumeration>>**

### TypeUser
```
┌──────────────────────┐
│   <<enumeration>>    │
│      TypeUser        │
├──────────────────────┤
│ ADMINISTRATEUR       │
│ DIRECTOR             │
│ MANAGER              │
│ RESOURCE_MANAGER     │
│ FINANCIAL            │
│ RECRUITER            │
│ RH                   │
│ EMPLOYEE             │
└──────────────────────┘
```

### Autres Énumérations (format identique) :

1. **TacheStatus** : A_FAIRE, EN_COURS, BLOQUE, TERMINE, ANNULE
2. **LeaveType** : SICK_LEAVE, ANNUAL_LEAVE, MATERNITY_LEAVE, UNPAID_LEAVE, SPECIAL_LEAVE
3. **LeaveRequestStatus** : PENDING, APPROVED, REJECTED
4. **ObjectifStatus** : NOT_STARTED, IN_PROGRESS, COMPLETED, CANCELLED, DEFERRED
5. **ObjectifPriorite** : LOW, MEDIUM, HIGH, URGENT
6. **EvaluationStatus** : DRAFT, PUBLISHED, COMPLETED
7. **EvaluationType** : ANNUAL, PROBATION, MID_YEAR, PROJECT_END
8. **FeedbackStatus** : DRAFT, OPEN, CLOSED, ARCHIVED
9. **RespondentType** : SELF, PEER, MANAGER, SUBORDINATE
10. **DepenseStatus** : PENDING, APPROVED, REJECTED
11. **PricingModel** : FIXED_PRICE, TIME_AND_MATERIALS
12. **SupportRequestType** : HARDWARE, SOFTWARE, NETWORK, ACCESS, OTHER
13. **Departement** : IT, HR, FINANCE, MARKETING, SALES, OPERATIONS
14. **TypeHistoriqueEquipe** : CREATION, MODIFICATION, SUPPRESSION, AJOUT_MEMBRE, RETRAIT_MEMBRE
15. **TypeHistoriqueProjet** : CREATION, MODIFICATION, CHANGEMENT_STATUT, AJOUT_TACHE, SUPPRESSION

---

## 🔗 Étape 3 : Créer les Relations

### Comment créer une relation dans Lucidchart :
1. Cliquer sur "Association" dans la bibliothèque UML
2. Glisser de la classe source à la classe cible
3. Clic droit sur la ligne → "Propriétés"
4. Définir le type et les cardinalités

### Relations Principales à Créer :

#### Core Business
```
Utilisateur (1) ──────── (*) Equipe  [membre de]
Utilisateur (1) ──────── (*) Equipe  [chef de]
Utilisateur (1) ──────── (*) Equipe  [director]
Utilisateur (0..1) ────── (*) Utilisateur  [supervise]
Utilisateur (1) ◆──────── (1) NotificationSettings  [possède]

Equipe (1) ◆──────────── (*) Projet  [contient]
Equipe (1) ──────────── (*) EquipeHistorique

Projet (1) ◆──────────── (*) Tache  [possède]
Projet (1) ──────────── (*) ProjetHistorique
```

#### Task Management
```
Tache (*) ──────────── (*) Utilisateur  [membres]
Tache (*) ──────────── (*) Utilisateur  [participants]
Tache (*) ──────────── (1) Utilisateur  [créée par]
Tache (*) ──────────── (1) Utilisateur  [supervisée par]

Tache (1) ◆──────────── (*) SousTache  [contient]
Tache (1) ◆──────────── (*) Commentaire  [possède]
Tache (1) ──────────── (*) TacheHistory  [tracée par]

SousTache (*) ──────── (1) Utilisateur  [assignée à]
Commentaire (*) ──────── (1) Utilisateur  [écrit par]
```

#### HR & Performance
```
Evaluation (*) ──────── (1) Utilisateur  [évaluateur]
Evaluation (*) ──────── (1) Utilisateur  [évalué]
Evaluation (*) ──────── (0..1) Equipe

Objectif (*) ──────────── (1) Utilisateur  [owner]
Objectif (*) ──────────── (0..1) Equipe

Feedback360 (1) ──────── (1) Utilisateur  [cible]
Feedback360 (*) ──────── (1) Utilisateur  [créé par]
Feedback360 (1) ◆────── (*) FeedbackResponse  [collecte]

FeedbackResponse (*) ──── (1) Utilisateur  [respondent]

LeaveRequest (*) ──────── (1) Utilisateur  [requester]
LeaveRequest (*) ──────── (1) Utilisateur  [approver]

Presence (*) ────────────── (1) Utilisateur
```

#### Infrastructure
```
Depense (*) ────────────── (1) Utilisateur

Message (*) ──────────── (1) Utilisateur  [sender]
Message (*) ──────────── (1) Utilisateur  [receiver]

Notification (*) ────────── (1) Utilisateur
```

#### Relations avec Énumérations (Dépendance)
```
Utilisateur ········> TypeUser
Tache ········> TacheStatus
Tache ········> PricingModel
Tache ········> SupportRequestType
LeaveRequest ········> LeaveType
LeaveRequest ········> LeaveRequestStatus
Objectif ········> ObjectifStatus
Objectif ········> ObjectifPriorite
Evaluation ········> EvaluationStatus
Evaluation ········> EvaluationType
Feedback360 ········> FeedbackStatus
FeedbackResponse ········> RespondentType
Depense ········> DepenseStatus
Equipe ········> Departement
```

---

## 🎨 Étape 4 : Mise en Forme Finale

1. **Organiser automatiquement** : Cliquer sur "Organiser" → "Disposition automatique"
2. **Ajouter un titre** : Insérer une zone de texte en haut : "Architecture SIMEG ERP - Diagramme de Classes UML"
3. **Ajouter une légende** :
   ```
   Légende :
   🔵 Core Business - Gestion centrale
   🟢 Task Management - Tâches et suivi
   🟠 HR & Performance - RH et évaluations
   🟣 Infrastructure - Support et finance
   🟡 Énumérations - Types système
   ```
4. **Exporter** : Fichier → Télécharger → PNG (haute résolution) ou PDF

---

## ⚡ Raccourcis Lucidchart Utiles

- **Dupliquer** : Ctrl+D
- **Aligner** : Sélectionner plusieurs objets → Clic droit → Aligner
- **Grille magnétique** : Affichage → Grille
- **Zoom** : Ctrl + molette souris
- **Rechercher** : Ctrl+F

---

## ✅ Checklist Finale

- [ ] 19 Classes créées dans leurs packages respectifs
- [ ] 16 Énumérations créées
- [ ] Toutes les relations tracées (50+ relations)
- [ ] Couleurs appliquées par package
- [ ] Titre et légende ajoutés
- [ ] Diagramme exporté en PNG/PDF haute qualité

**Temps estimé** : 2-3 heures pour un diagramme complet et professionnel.

Bon courage ! 🚀
