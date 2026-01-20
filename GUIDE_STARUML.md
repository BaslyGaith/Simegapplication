# Guide Complet : Créer le Diagramme de Classes SIMEG sur StarUML

## 🚀 Étape 1 : Installation de StarUML

1. **Télécharger StarUML** :
   - Aller sur https://staruml.io/
   - Cliquer sur "Download" (version gratuite disponible)
   - Installer le logiciel sur Windows

2. **Lancer StarUML** et créer un nouveau projet :
   - File → New
   - Choisir "UML Class Diagram"
   - Sauvegarder le projet : `SIMEG_ERP_Architecture.mdj`

---

## 📦 Étape 2 : Organisation du Projet

### Structure des Packages dans Model Explorer (panneau gauche)

Créer cette hiérarchie :
```
📁 Model
  ├─ 📦 Core Business
  │    ├─ Utilisateur
  │    ├─ Equipe
  │    └─ Projet
  ├─ 📦 Task Management
  │    ├─ Tache
  │    ├─ SousTache
  │    ├─ Commentaire
  │    └─ TacheHistory
  ├─ 📦 HR & Performance
  │    ├─ Evaluation
  │    ├─ Objectif
  │    ├─ Feedback360
  │    ├─ FeedbackResponse
  │    ├─ LeaveRequest
  │    └─ Presence
  ├─ 📦 Infrastructure
  │    ├─ Depense
  │    ├─ Message
  │    ├─ Notification
  │    ├─ NotificationSettings
  │    ├─ EquipeHistorique
  │    └─ ProjetHistorique
  └─ 📦 Enumerations
       ├─ TypeUser
       ├─ TacheStatus
       ├─ LeaveType
       └─ ... (16 enums au total)
```

**Comment créer un package :**
- Clic droit sur "Model" → Add → Package
- Renommer le package
- Répéter pour chaque domaine

---

## 🏢 Étape 3 : Créer les Classes - CORE BUSINESS

### Classe : Utilisateur

1. **Créer la classe** :
   - Clic droit sur package "Core Business" → Add → Class
   - Nom : `Utilisateur`
   - Stéréotype : `<<Entity>>`

2. **Ajouter les attributs** (clic droit sur Utilisateur → Add → Attribute) :
   ```
   - id: Long
   - nom: String
   - prenom: String
   - email: String
   - password: String
   - poste: String
   - departement: String
   - phone: String
   - address: String
   - dateNaissance: LocalDate
   - dateEmbauche: LocalDate
   - salaire: Double
   - profileImage: String
   - annualLeaveBalance: Double
   - sickLeaveBalance: Double
   - status: boolean
   - type: TypeUser
   ```

3. **Ajouter les méthodes** (clic droit sur Utilisateur → Add → Operation) :
   ```
   + login(): void
   + logout(): void
   + updateProfile(): void
   + requestLeave(): LeaveRequest
   ```

4. **Configurer les propriétés** :
   - Sélectionner l'attribut `id`
   - Properties (panneau droit) → Cocher "isID"
   - Visibility : private (-)

### Classe : Equipe

**Attributs** :
```
- id: long {isID}
- nom: String
- status: String
- domaine: String
- departement: Departement
- creationDate: LocalDate
- deleted: boolean
- nonRemovable: boolean
```

**Méthodes** :
```
+ addMembre(u: Utilisateur): void
+ removeMembre(u: Utilisateur): void
+ assignProject(p: Projet): void
```

### Classe : Projet

**Attributs** :
```
- id: long {isID}
- projectName: String
- projectDesc: String
- status: String
- nonRemovable: boolean
- startDate: LocalDateTime
- endDate: Date
```

**Méthodes** :
```
+ addTask(t: Tache): void
+ updateStatus(s: String): void
+ calculateProgress(): int
```

---

## 📋 Étape 4 : TASK MANAGEMENT

### Classe : Tache

**Attributs** :
```
- id: long {isID}
- nom: String
- description: String
- status: TacheStatus
- progress: int
- priority: String
- supportRequestType: SupportRequestType
- isSupportRequest: boolean
- dailyRate: Double
- cost: Double
- pricingModel: PricingModel
- billable: Boolean
- dateDebut: LocalDate
- dateFin: LocalDate
- createdAt: LocalDateTime
- updatedAt: LocalDateTime
```

**Méthodes** :
```
+ updateProgress(p: int): void
+ addSubtask(st: SousTache): void
+ calculateCost(): Double
```

### Classe : SousTache

**Attributs** :
```
- id: long {isID}
- text: String
- isChecked: boolean
- updated: Date
```

**Méthodes** :
```
+ toggle(): void
```

### Classe : Commentaire

**Attributs** :
```
- id: long {isID}
- text: String
- createdAt: LocalDateTime
```

**Méthodes** :
```
+ edit(newText: String): void
```

### Classe : TacheHistory

**Attributs** :
```
- id: Long {isID}
- action: String
- description: String
- timestamp: LocalDateTime
```

---

## 👥 Étape 5 : HR & PERFORMANCE

### Classe : Evaluation
```
Attributs:
- id: Long {isID}
- titre: String
- type: EvaluationType
- dateEvaluation: LocalDate
- scoreGlobal: Integer
- commentaires: String
- objectifsAtteints: String
- pointsAmeliorer: String
- status: EvaluationStatus
- dateCreation: LocalDate
```

### Classe : Objectif
```
Attributs:
- id: Long {isID}
- titre: String
- description: String
- dateDebut: LocalDate
- dateFin: LocalDate
- progressPercentage: Integer
- status: ObjectifStatus
- priorite: ObjectifPriorite
- dateCreation: LocalDate

Méthodes:
+ updateProgress(p: int): void
+ complete(): void
```

### Classe : Feedback360
```
Attributs:
- id: Long {isID}
- reviewCycle: String
- status: FeedbackStatus
- dueDate: LocalDate
- competencies: String
- createdAt: LocalDateTime
- closedAt: LocalDateTime

Méthodes:
+ requestFeedback(): void
+ close(): void
```

### Classe : FeedbackResponse
```
Attributs:
- id: Long {isID}
- respondentType: RespondentType
- ratingsJson: String
- strengths: String
- improvements: String
- submittedAt: LocalDateTime
- isAnonymous: Boolean
```

### Classe : LeaveRequest
```
Attributs:
- id: Long {isID}
- leaveType: LeaveType
- startDate: LocalDate
- endDate: LocalDate
- reason: String
- status: LeaveRequestStatus
- rejectionReason: String
- createdAt: LocalDateTime
- approvalDate: LocalDateTime
- attachmentPath: String
- hoursPerDay: Integer

Méthodes:
+ approve(): void
+ reject(reason: String): void
```

### Classe : Presence
```
Attributs:
- id: long {isID}
- presence: boolean
- date: LocalDate
```

---

## 🔧 Étape 6 : INFRASTRUCTURE

### Classe : Depense
```
Attributs:
- id: long {isID}
- description: String
- amount: double
- date: LocalDate
- status: DepenseStatus
- comment: String

Méthodes:
+ approve(): void
+ reject(): void
```

### Classe : Message
```
Attributs:
- id: Long {isID}
- content: String
- timestamp: Long

Méthodes:
+ send(): void
+ markAsRead(): void
```

### Classe : Notification
```
Attributs:
- id: Long {isID}
- message: String
- type: String
- read: boolean
- createdAt: LocalDateTime

Méthodes:
+ markAsRead(): void
```

### Classe : NotificationSettings
```
Attributs:
- id: Long {isID}
- emailNotificationsEnabled: boolean
- pushNotificationsEnabled: boolean
- taskNotificationsEnabled: boolean
- projectNotificationsEnabled: boolean
- teamNotificationsEnabled: boolean
```

### Classe : EquipeHistorique
```
Attributs:
- id: long {isID}
- type: TypeHistoriqueEquipe
- action: String
- date: Date
- acteur: String
```

### Classe : ProjetHistorique
```
Attributs:
- id: long {isID}
- type: TypeHistoriqueProjet
- action: String
- date: Date
- acteur: String
```

---

## 📊 Étape 7 : ÉNUMÉRATIONS (16 au total)

**Comment créer une énumération dans StarUML** :
1. Clic droit sur package "Enumerations" → Add → Enumeration
2. Renommer l'énumération
3. Clic droit sur l'enum → Add → Enumeration Literal
4. Ajouter chaque valeur

### Liste Complète des Énumérations

1. **TypeUser**
   - ADMINISTRATEUR
   - DIRECTOR
   - MANAGER
   - RESOURCE_MANAGER
   - FINANCIAL
   - RECRUITER
   - RH
   - EMPLOYEE

2. **TacheStatus**
   - A_FAIRE
   - EN_COURS
   - BLOQUE
   - TERMINE
   - ANNULE

3. **LeaveType**
   - SICK_LEAVE
   - ANNUAL_LEAVE
   - MATERNITY_LEAVE
   - UNPAID_LEAVE
   - SPECIAL_LEAVE

4. **LeaveRequestStatus**
   - PENDING
   - APPROVED
   - REJECTED

5. **ObjectifStatus**
   - NOT_STARTED
   - IN_PROGRESS
   - COMPLETED
   - CANCELLED
   - DEFERRED

6. **ObjectifPriorite**
   - LOW
   - MEDIUM
   - HIGH
   - URGENT

7. **EvaluationStatus**
   - DRAFT
   - PUBLISHED
   - COMPLETED

8. **EvaluationType**
   - ANNUAL
   - PROBATION
   - MID_YEAR
   - PROJECT_END

9. **FeedbackStatus**
   - DRAFT
   - OPEN
   - CLOSED
   - ARCHIVED

10. **RespondentType**
    - SELF
    - PEER
    - MANAGER
    - SUBORDINATE

11. **DepenseStatus**
    - PENDING
    - APPROVED
    - REJECTED

12. **PricingModel**
    - FIXED_PRICE
    - TIME_AND_MATERIALS

13. **SupportRequestType**
    - HARDWARE
    - SOFTWARE
    - NETWORK
    - ACCESS
    - OTHER

14. **Departement**
    - IT
    - HR
    - FINANCE
    - MARKETING
    - SALES
    - OPERATIONS

15. **TypeHistoriqueEquipe**
    - CREATION
    - MODIFICATION
    - SUPPRESSION
    - AJOUT_MEMBRE
    - RETRAIT_MEMBRE

16. **TypeHistoriqueProjet**
    - CREATION
    - MODIFICATION
    - CHANGEMENT_STATUT
    - AJOUT_TACHE
    - SUPPRESSION

---

## 🔗 Étape 8 : Créer les Relations

### Comment créer une relation dans StarUML

1. **Association simple** :
   - Toolbox (panneau gauche) → Association
   - Cliquer sur classe source → glisser vers classe cible
   - Double-cliquer sur la ligne pour éditer

2. **Configurer les cardinalités** :
   - Sélectionner la relation
   - Properties (panneau droit)
   - End1 Multiplicity : `1`, `*`, `0..1`, etc.
   - End2 Multiplicity : idem

3. **Types de relations** :
   - **Association** : ligne simple `────`
   - **Composition** : losange plein `◆────`
   - **Aggregation** : losange vide `◇────`
   - **Dependency** : ligne pointillée `- - ->`
   - **Generalization** : flèche vide `────▷`

### Relations à Créer

#### A. Core Business Relations

1. **Utilisateur ↔ Equipe (membre)**
   - Type : Association
   - End1 (Utilisateur) : `*`
   - End2 (Equipe) : `*`
   - Role End2 : `equipes`

2. **Utilisateur → Equipe (chef)**
   - Type : Association
   - End1 (Utilisateur) : `1`
   - End2 (Equipe) : `*`
   - Role End1 : `chef`

3. **Utilisateur → Equipe (director)**
   - Type : Association
   - End1 (Utilisateur) : `1`
   - End2 (Equipe) : `*`
   - Role End1 : `director`

4. **Utilisateur → Utilisateur (supervise)**
   - Type : Association
   - End1 (Utilisateur - supervisor) : `0..1`
   - End2 (Utilisateur - subordinates) : `*`

5. **Utilisateur ◆→ NotificationSettings**
   - Type : Composition
   - End1 (Utilisateur) : `1`
   - End2 (NotificationSettings) : `1`

6. **Equipe ◆→ Projet**
   - Type : Composition
   - End1 (Equipe) : `1`
   - End2 (Projet) : `*`

7. **Equipe → EquipeHistorique**
   - Type : Association
   - End1 (Equipe) : `1`
   - End2 (EquipeHistorique) : `*`

8. **Projet ◆→ Tache**
   - Type : Composition
   - End1 (Projet) : `1`
   - End2 (Tache) : `*`

9. **Projet → ProjetHistorique**
   - Type : Association
   - End1 (Projet) : `1`
   - End2 (ProjetHistorique) : `*`

#### B. Task Management Relations

10. **Tache ↔ Utilisateur (membres)**
    - Type : Association
    - End1 (Tache) : `*`
    - End2 (Utilisateur) : `*`
    - Role End2 : `membres`

11. **Tache ↔ Utilisateur (participants)**
    - Type : Association
    - End1 (Tache) : `*`
    - End2 (Utilisateur) : `*`
    - Role End2 : `participants`

12. **Tache → Utilisateur (createdBy)**
    - Type : Association
    - End1 (Tache) : `*`
    - End2 (Utilisateur) : `1`
    - Role End2 : `createdBy`

13. **Tache → Utilisateur (supervisor)**
    - Type : Association
    - End1 (Tache) : `*`
    - End2 (Utilisateur) : `1`
    - Role End2 : `supervisor`

14. **Tache ◆→ SousTache**
    - Type : Composition
    - End1 (Tache) : `1`
    - End2 (SousTache) : `*`

15. **Tache ◆→ Commentaire**
    - Type : Composition
    - End1 (Tache) : `1`
    - End2 (Commentaire) : `*`

16. **Tache → TacheHistory**
    - Type : Association
    - End1 (Tache) : `1`
    - End2 (TacheHistory) : `*`

17. **SousTache → Utilisateur**
    - Type : Association
    - End1 (SousTache) : `*`
    - End2 (Utilisateur) : `1`
    - Role End2 : `assignedTo`

18. **Commentaire → Utilisateur**
    - Type : Association
    - End1 (Commentaire) : `*`
    - End2 (Utilisateur) : `1`
    - Role End2 : `author`

#### C. HR & Performance Relations

19. **Evaluation → Utilisateur (evaluateur)**
    - Type : Association
    - End1 (Evaluation) : `*`
    - End2 (Utilisateur) : `1`
    - Role End2 : `evaluateur`

20. **Evaluation → Utilisateur (evalue)**
    - Type : Association
    - End1 (Evaluation) : `*`
    - End2 (Utilisateur) : `1`
    - Role End2 : `evalue`

21. **Evaluation → Equipe**
    - Type : Association
    - End1 (Evaluation) : `*`
    - End2 (Equipe) : `0..1`

22. **Objectif → Utilisateur**
    - Type : Association
    - End1 (Objectif) : `*`
    - End2 (Utilisateur) : `1`

23. **Objectif → Equipe**
    - Type : Association
    - End1 (Objectif) : `*`
    - End2 (Equipe) : `0..1`

24. **Feedback360 → Utilisateur (target)**
    - Type : Association
    - End1 (Feedback360) : `1`
    - End2 (Utilisateur) : `1`
    - Role End2 : `targetUser`

25. **Feedback360 → Utilisateur (createdBy)**
    - Type : Association
    - End1 (Feedback360) : `*`
    - End2 (Utilisateur) : `1`
    - Role End2 : `createdBy`

26. **Feedback360 ◆→ FeedbackResponse**
    - Type : Composition
    - End1 (Feedback360) : `1`
    - End2 (FeedbackResponse) : `*`

27. **FeedbackResponse → Utilisateur**
    - Type : Association
    - End1 (FeedbackResponse) : `*`
    - End2 (Utilisateur) : `1`
    - Role End2 : `respondent`

28. **LeaveRequest → Utilisateur (requester)**
    - Type : Association
    - End1 (LeaveRequest) : `*`
    - End2 (Utilisateur) : `1`
    - Role End2 : `requester`

29. **LeaveRequest → Utilisateur (approver)**
    - Type : Association
    - End1 (LeaveRequest) : `*`
    - End2 (Utilisateur) : `1`
    - Role End2 : `approver`

30. **Presence → Utilisateur**
    - Type : Association
    - End1 (Presence) : `*`
    - End2 (Utilisateur) : `1`

#### D. Infrastructure Relations

31. **Depense → Utilisateur**
    - Type : Association
    - End1 (Depense) : `*`
    - End2 (Utilisateur) : `1`
    - Role End2 : `employee`

32. **Message → Utilisateur (sender)**
    - Type : Association
    - End1 (Message) : `*`
    - End2 (Utilisateur) : `1`
    - Role End2 : `sender`

33. **Message → Utilisateur (receiver)**
    - Type : Association
    - End1 (Message) : `*`
    - End2 (Utilisateur) : `1`
    - Role End2 : `receiver`

34. **Notification → Utilisateur**
    - Type : Association
    - End1 (Notification) : `*`
    - End2 (Utilisateur) : `1`

#### E. Relations avec Énumérations (Dependency)

35-50. **Créer des dépendances** (ligne pointillée) :
- Utilisateur → TypeUser
- Tache → TacheStatus
- Tache → PricingModel
- Tache → SupportRequestType
- LeaveRequest → LeaveType
- LeaveRequest → LeaveRequestStatus
- Objectif → ObjectifStatus
- Objectif → ObjectifPriorite
- Evaluation → EvaluationStatus
- Evaluation → EvaluationType
- Feedback360 → FeedbackStatus
- FeedbackResponse → RespondentType
- Depense → DepenseStatus
- Equipe → Departement
- EquipeHistorique → TypeHistoriqueEquipe
- ProjetHistorique → TypeHistoriqueProjet

---

## 🎨 Étape 9 : Mise en Forme et Personnalisation

### 1. Organiser le Diagramme
- **Format → Auto Layout** : Arrange automatiquement les éléments
- **Format → Align** : Aligner plusieurs éléments sélectionnés
- **View → Show Grid** : Afficher la grille pour un alignement précis

### 2. Personnaliser les Couleurs

**Par Package** (sélectionner toutes les classes d'un package) :
- Core Business : Bleu (#667EEA)
- Task Management : Vert (#48BB78)
- HR & Performance : Orange (#ED8936)
- Infrastructure : Violet (#9F7AEA)
- Énumérations : Jaune (#FBD38D)

**Comment appliquer** :
- Sélectionner une classe
- Properties → FillColor → Choisir la couleur
- Répéter pour toutes les classes du package

### 3. Ajouter des Notes Explicatives

- Toolbox → Note
- Placer à côté de Utilisateur : "Entité centrale du système représentant tous les utilisateurs"
- Placer à côté de Tache : "Gestion complète avec suivi financier et historique"

### 4. Ajuster la Visibilité

**Afficher/Masquer des éléments** :
- Format → Show/Hide → Attributes
- Format → Show/Hide → Operations
- Format → Show/Hide → Visibility

---

## 💾 Étape 10 : Export et Sauvegarde

### 1. Sauvegarder le Projet
- File → Save : `SIMEG_ERP_Architecture.mdj`

### 2. Exporter le Diagramme

**PNG (Haute Qualité)** :
- File → Export Diagram → PNG
- Résolution : 300 DPI
- Transparent Background : Décoché
- Nom : `SIMEG_Diagramme_Classes.png`

**SVG (Vectoriel)** :
- File → Export Diagram → SVG
- Nom : `SIMEG_Diagramme_Classes.svg`
- Parfait pour l'impression et le redimensionnement

**PDF** :
- File → Export Diagram → PDF
- Nom : `SIMEG_Diagramme_Classes.pdf`
- Idéal pour les rapports

### 3. Générer du Code (Bonus)

StarUML peut générer le code Java à partir du diagramme :
- Tools → Java → Generate Code
- Sélectionner le dossier de destination
- Il génère les classes, attributs et méthodes !

---

## ⚡ Raccourcis StarUML Utiles

| Raccourci | Action |
|-----------|--------|
| `Ctrl+N` | Nouveau projet |
| `Ctrl+S` | Sauvegarder |
| `Ctrl+Z` | Annuler |
| `Ctrl+Y` | Refaire |
| `Del` | Supprimer élément sélectionné |
| `Ctrl+D` | Dupliquer élément |
| `Ctrl+G` | Grouper éléments |
| `Ctrl+Shift+G` | Dégrouper |
| `F11` | Plein écran |
| `Ctrl+Wheel` | Zoom |

---

## 📝 Checklist Finale

- [ ] 19 Classes créées avec stéréotype <<Entity>>
- [ ] Tous les attributs ajoutés avec types corrects
- [ ] Toutes les méthodes principales ajoutées
- [ ] 16 Énumérations créées avec leurs valeurs
- [ ] 50+ Relations créées avec cardinalités
- [ ] Couleurs appliquées par package
- [ ] Layout organisé et lisible
- [ ] Projet sauvegardé (.mdj)
- [ ] Diagramme exporté en PNG/SVG/PDF

---

## 🎯 Conseils Professionnels

1. **Travailler par étapes** : Créer d'abord toutes les classes, puis les relations
2. **Utiliser le Model Explorer** : Navigation facile entre les packages
3. **Sauvegarder régulièrement** : Ctrl+S fréquemment
4. **Vérifier les cardinalités** : Double-vérifier chaque relation
5. **Exporter en plusieurs formats** : Garder SVG pour modifications futures

**Temps estimé** : 3-4 heures pour un diagramme complet et professionnel

Bon courage avec StarUML ! C'est un excellent choix pour un diagramme académique de qualité. 🚀
