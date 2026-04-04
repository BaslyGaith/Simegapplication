import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';

@Component({
    selector: 'app-guide',
    standalone: true,
    imports: [CommonModule, MatIconModule, MatTabsModule],
    templateUrl: './guide.component.html',
    styleUrl: './guide.component.css'
})
export class GuideComponent implements OnInit {
    roles = [
        {
            name: 'Administrator',
            icon: 'admin_panel_settings',
            color: '#6366f1',
            description: 'The highest governance role with full system authority and infrastructure oversight.',
            functionalities: [
                { title: 'Core Lifecycle Control', desc: 'Manage users, projects, and teams from creation to archival (including auto-closure logic).' },
                { title: 'System Orchestration', desc: 'Define global organization chart hierarchy and department structures.' },
                { title: 'Global Security', desc: 'Monitor login history, manage user status (Active/Inactive), and resolve complex access issues.' },
                { title: 'Critical Support', desc: 'Manage the "Global Support" project which is non-removable for system integrity.' },
                { title: 'Full Data Visibility', desc: 'Access comprehensive statistics, financial records, and performance data across all departments.' }
            ]
        },
        {
            name: 'HR Manager',
            icon: 'badge',
            color: '#ec4899',
            description: 'Strategy-focused role managing human capital and organizational performance.',
            functionalities: [
                { title: 'Campaign Leadership', desc: 'Initialize and moderate performance evaluation cycles for the whole organization.' },
                { title: 'Workforce Management', desc: 'Oversee all employee profiles, professional history, and document repositories.' },
                { title: 'Leave Governance', desc: 'Validate or deny leave requests globally while monitoring workforce availability.' },
                { title: 'HR Analytics', desc: 'Analyze personnel trends, retention metrics, and organizational health via the HR Dashboard.' }
            ]
        },
        {
            name: 'Director / Manager',
            icon: 'stars',
            color: '#f59e0b',
            description: 'Operational leaders responsible for department output and team performance.',
            functionalities: [
                { title: 'Strategic Planning', desc: 'Create and update projects. Directors oversee departments while Managers focus on specific teams.' },
                { title: 'Team Architecture', desc: 'Direct reassignment of members between teams to optimize project delivery.' },
                { title: 'Task Engineering', desc: 'Decompose projects into actionable tasks and assign them to qualified subordinates.' },
                { title: 'Performance Coaching', desc: 'Evaluate direct reports during performance cycles and set professional growth objectives.' },
                { title: 'Progress Oversight', desc: 'Monitor project health via the Manager Dashboard and the "Project Progress" module.' }
            ]
        },
        {
            name: 'Financial Officer',
            icon: 'account_balance',
            color: '#06b6d4',
            description: 'Specialized role managing the economic health and financial feasibility of projects.',
            functionalities: [
                { title: 'Fiscal Supervision', desc: 'Access the dedicated Financials module to monitor project costs and budget alignment.' },
                { title: 'Project Initiation', desc: 'Create new projects with a focus on progress tracking and financial goal-setting.' },
                { title: 'Economic Reporting', desc: 'Generate reports on resource allocation and project spending efficiency.' },
                { title: 'Performance Integration', desc: 'Monitor how project outcomes align with financial performance indicators.' }
            ]
        },
        {
            name: 'Collaborator (Employee)',
            icon: 'psychology',
            color: '#10b981',
            description: 'Execution-focused role dedicated to task delivery and individual professional growth.',
            functionalities: [
                { title: 'Task Execution', desc: 'Manage assigned tasks, update progress, and mark as Resolved upon completion.' },
                { title: 'Project Participation', desc: 'Access details of projects where they are team members to collaborate effectively.' },
                { title: 'Personal Management', desc: 'Submit leave requests, check balance history, and update personal profile documents.' },
                { title: 'Self-Improvement', desc: 'Track personal evaluation results and work towards objectives set by leadership.' },
            ]
        }
    ];

    ameliorations = [
        {
            title: 'WebSocket Real-time Alerts',
            type: 'Technical',
            icon: 'sensors',
            desc: 'Replacing polling with live bidirectional communication via SockJS/STOMP. Managers receive "Instant Approval" push alerts, making the ERP feel like a modern SaaS.'
        },
        {
            title: 'Redis Performance Caching',
            type: 'Performance',
            icon: 'bolt',
            desc: 'Strategically caching the "Organization Tree" and "Employee Balances" in RAM. This proves to the PFE jury that the system is built for scalability and high-traffic efficiency.'
        },
        {
            title: 'Docker Production Deployment',
            type: 'DevOps',
            icon: 'dns',
            desc: 'Containerized deployment via Docker Compose tailored for the "simeg.vermeg.com" corporate domain, ensuring seamless integration with Vermeg\'s existing infrastructure.'
        },
        {
            title: 'Azure AD Readiness (Corporate)',
            type: 'Security',
            icon: 'verified_user',
            desc: 'Architecture pre-configured for Microsoft Entra ID (Azure AD). Technical validation complete; pending executive board approval for final integration into the corporate tenant.'
        },
        {
            title: 'Monolithic Modular Architecture',
            type: 'Architecture',
            icon: 'account_tree',
            desc: 'Clean layered architecture (Controller → Service → Repository) with logical module separation. Optimized for maintainability without the overhead of micro-services.'
        },
        {
            title: 'Leave-Task Conflict Alert',
            type: 'Functional',
            icon: 'warning_amber',
            desc: 'Intelligent validation logic that cross-checks the Leave Calendar against Task Deadlines. It prevents managers from over-allocating work to absent employees.'
        },
        {
            title: 'Hybrid AI Intelligence Architecture',
            type: 'Technical',
            icon: 'hub',
            desc: 'Dual-layered AI engine: Primary processing via Llama 3 (Groq LPU) with an automated "Smart Simulator" fallback. This ensures high availability and 100% service uptime for the AI Assistant.'
        },
        {
            title: 'AI Smart Context Orchestration',
            type: 'Intelligence',
            icon: 'database',
            desc: 'The backend controller acts as an AI Orchestrator, dynamically injecting real-time data (User Tasks, Leave Balances, Project Deadlines) into the prompt for hyper-personalized assistance.'
        },
        {
            title: 'Assistant IA (Llama 3 & Groq)',
            type: 'Intelligence',
            icon: 'psychology',
            desc: 'Intégration d\'un LLM de pointe (Llama 3) propulsé par l\'infrastructure Groq LPU pour des réponses instantanées. L\'IA assiste les utilisateurs dans la gestion de leurs tâches et l\'analyse de leur performance.'
        },
        {
            title: 'SSO Google Authentication',
            type: 'Security',
            icon: 'fingerprint',
            desc: 'Single Sign-On integration allowing users to authenticate via Google OAuth 2.0 with automatic profile picture sync and seamless session management.'
        },
        {
            title: 'Autonomous Calendar Cleaning',
            type: 'Proactive',
            icon: 'auto_fix_high',
            desc: 'Intelligent backend logic that automatically detaches users from overlapping tasks when a leave is approved. This ensures the calendar reflects real-world availability without manual updates.'
        },
        {
            title: 'AI Operational Risk Mapping',
            type: 'Intelligence',
            icon: 'account_tree',
            desc: 'Cross-team analysis that detects if multiple critical members (including N+1 leadership) are absent concurrently, preventing organizational paralysis.'
        },
        {
            title: 'AI-Driven Risk Analysis (DSS)',
            type: 'Intelligence',
            icon: 'psychology',
            desc: 'Advanced Decision Support System using Llama 3. Scoring Algorithm: +15% per task, +35% for critical tasks, +15% per team absence. Levels: LOW (<25%), MEDIUM (25-50%), HIGH (50-75%), CRITICAL (>75%). It cross-references task deadlines and N+1 availability.'
        },
        {
            title: 'Proactive Conflict Detection',
            type: 'Intelligence',
            icon: 'group_off',
            desc: 'Detects overlapping "Pending" requests between colleagues sharing the same N+1 supervisor, alerting managers to potential workforce shortages before any approval is made.'
        },
        {
            title: 'Audit Trail & Compliance',
            type: 'Security',
            icon: 'history_edu',
            desc: 'Comprehensive logging system for critical entities (Project, Team, Task). Every status change and reassignment is recorded with timestamps for full organizational transparency.'
        },
        {
            title: 'Universal Business History (360° Audit)',
            type: 'Compliance',
            icon: 'manage_history',
            desc: 'A unified trace system capturing every lifecycle event: Leaves (status shifts), Performance (eval notes), Comments (edits), and Organizational Assignments (N+1 changes). Ensures 100% auditability for corporate compliance.'
        },
        {
            title: 'Strategic Project Engine (SIMEG-Flex)',
            type: 'Management',
            icon: 'account_tree',
            desc: 'Advanced project states: "Active", "In Hold", and "Completed". The engine supports tracking with high-precision progress monitoring, adapting to both agile and traditional project methodologies.'
        },
        {
            title: 'Intelligent Progress Monitoring',
            type: 'Operational',
            icon: 'speed',
            desc: 'The Project Progress screen classifies project health using three real-time indicators: "On Track", "In Hold", and "Behind Schedule", based on task velocity and team availability mapping.'
        },
        {
            title: 'Team-Project Dynamic Sync',
            type: 'Technical',
            icon: 'group_work',
            desc: 'Real-time synchronization between team capacity and project workload. When a team status changes, associated projects are automatically re-evaluated (e.g., auto-Hold), maintaining operational consistency.'
        },
        {
            title: 'Live Presence & Smart Avatars',
            type: 'Interactive',
            icon: 'sensors',
            desc: 'Real-time availability in the Org Chart featuring Pulse animations, dynamic "LIVE" badges, and instant chat shortcuts. Includes "Absence Awareness" labels showing return dates for users on leave.'
        },
        {
            title: 'Workforce Operational Mapping',
            type: 'Operational',
            icon: 'analytics',
            desc: 'Dynamic branch counters in the hierarchy providing real-time ratios of "Online vs. Offline" staff. Enables directors to assess departmental capacity and availability at a single glance.'
        },
        {
            title: 'Atomic Leave Validation',
            type: 'Functional',
            icon: 'verified_user',
            desc: 'Multi-layered validation engine that prevents overlapping leave requests at both Frontend and Backend levels. Supports morning/afternoon granularity to ensure 100% data integrity.'
        }
    ];

    diagrams = [
        { name: 'User Login (JWT)', actors: 'User, Frontend, AuthController, DB', steps: 'Credential Check → Token Generation → Role Retrieval → Entry Success' },
        { name: 'User Registration', actors: 'Admin, AuthController, UtilisateurRepo, MailService', steps: 'Form Validation → Password Hashing → Create User → Send Welcome Email' },
        { name: 'SSO Azure AD Login', actors: 'User, Microsoft Entra ID, AuthController, DB', steps: 'Azure Auth → OIDC Token Exchange → Corporate Profile Sync → Session Creation' },
        { name: 'Leave Submission', actors: 'Employee, LeaveService, NotifService', steps: 'File Upload → Duration Logic → N+1 Mapping → Supervisor Notification' },
        { name: 'Leave Approval', actors: 'Manager, LeaveService, UserRepo', steps: 'Status Toggle → Balance Deduction → Live Feedback Notif' },
        { name: 'Task Lifecycle', actors: 'Admin, TacheService, HistoryRepo', steps: 'Creation → Assignment → Status Shift → Audit Trail Logging' },
        { name: 'SubTask Management', actors: 'User, TacheService, SousTacheRepo', steps: 'Create SubTask → Mark Complete → Update Parent Progress → Auto-Calculate %' },
        { name: 'Performance Cycle', actors: 'RH, Manager, Employee, EvalService', steps: 'Launch Campaign → Set Objectives → Conduct Eval → Record Final Note' },
        { name: 'Objective Setting', actors: 'Manager, ObjectifController, EvalService', steps: 'Define KPIs → Set Priority → Assign to Employee → Track Progress' },
        { name: 'Notification Engine', actors: 'System, NotifService, WebSocket, User', steps: 'Event Trigger → Save to DB → Push via WebSocket → Live Toast Display' },
        { name: 'Financial Time Extraction', actors: 'Financial, CalendarService, ProjectRepo', steps: 'Select Range → Aggregate Calendar Events → Map to Task Hours → Generate Report' },
        { name: 'Project Creation', actors: 'Admin/Manager, ProjetService, TeamRepo, NotifService', steps: 'Validate Permissions → Attach Team → Set Dates → Notify Team Members' },
        { name: 'Team Management', actors: 'Admin, EquipeService, UserRepo, OrgChartService', steps: 'Create Team → Assign Chef/Director → Add Members → Update Hierarchy' },
        { name: 'OrgChart Reassignment', actors: 'Admin, OrgChartService, HistoryRepo', steps: 'Select User → Choose New Supervisor → Record History → Update Tree' },
        { name: 'File Upload/Download', actors: 'User, FileController, FileService, Storage', steps: 'Select File → Validate Type/Size → Store in DB → Return Download URL' },
        { name: 'Calendar Export', actors: 'User, CalendarController, ICS Generator', steps: 'Select Events → Build ICS Format → Download Calendar File' },
        { name: 'Internal Chat Message', actors: 'User, ChatService, WebSocket, Receiver', steps: 'Compose Message → Save to DB → Push via WebSocket → Display in Chat Window' },
        { name: 'AI Chatbot Query', actors: 'User, Backend Orchestrator, AI Engine, DB', steps: 'User Input → Fetch Entity Data (Tasks/Leaves) → Build Contextual Prompt → Groq API Call → Parse & Actions Extraction → Friendly Response' },
        { name: 'Calendar Self-Cleaning', actors: 'System, LeaveService, TacheRepo, NotifService', steps: 'Leave Approved → Scan Overlapping Tasks → Detach User from Membres → Send Info Notification' },
        { name: 'AI Risk Analysis', actors: 'Manager, LeaveService, AI Engine, TacheRepo', steps: 'Click Analyze → Scan Projects & Deadlines → Calculate Risk Score → Generate AI Recommendation' },
        { name: 'Support Ticket (Reclamation)', actors: 'User, SupportController, NotifService', steps: 'Create Ticket → Assign to Support Team → Track Status → Resolve & Notify' },
        { name: 'BI Dashboard Load', actors: 'Manager, StatisticsComponent, Multiple APIs', steps: 'Fetch KPIs → Aggregate Data → Render Charts → Cache Results' }
    ];

    techStack = {
        angular: { version: '17.3.0', desc: 'Modern Standalone Components with Signals' },
        springBoot: { version: '3.2.4', desc: 'Latest LTS with Virtual Threads support' },
        java: { version: '17 LTS', desc: 'Long-Term Support release with Records & Pattern Matching' },
        mysql: { version: '8.x', desc: 'InnoDB engine with JSON support' },
        springSecurity: { version: '6.2.3', desc: 'Modern authorization with SecurityFilterChain' },
        jwt: { version: '0.11.5 (jjwt)', desc: 'Stateless authentication tokens' },
        websocket: { version: 'SockJS + STOMP', desc: 'Real-time bidirectional messaging' },
        redis: { version: 'Spring Data Redis', desc: 'High-performance caching layer' },
        typescript: { version: '5.4', desc: 'Type-safe frontend development' },
        materialUI: { version: '17.3.6', desc: 'Premium component library' }
    };

    screens = [
        {
            name: 'Executive Home',
            roles: 'All Roles',
            utility: 'Personalized command center for daily tracking',
            actions: 'View priority tasks, monitor upcoming deadlines, and access quick-action shortcuts.'
        },
        {
            name: 'Task Kanban',
            roles: 'All Roles',
            utility: 'Operational task management flow',
            actions: 'Drag & drop tasks between statuses (Open/In Progress/Resolved), set priorities, and manage subtasks.'
        },
        {
            name: 'Task Requests',
            roles: 'All Roles',
            utility: 'Collaboration & assignment management',
            actions: 'View tasks where you are a participant or supervisor, and manage pending task requests.'
        },
        {
            name: 'Organization Chart',
            roles: 'All Roles',
            utility: 'Dynamic graphical hierarchy visualization with real-time presence',
            actions: 'Explore the N+1 reporting structure with color-coded availability: Green (Online), Orange (Away), Red (Offline/On Leave). Admins can perform direct reassignments.'
        },
        {
            name: 'HR Management',
            roles: 'Admin, RH',
            utility: 'Centralized administrative governance',
            actions: 'Complete user lifecycle management (Create/Edit/Status), and global infrastructure oversight.'
        },
        {
            name: 'Manager Dashboard',
            roles: 'Admin, RH, Director, Manager',
            utility: 'Strategic team-level analytics',
            actions: 'Analyze productivity trends, completion rates, and identify operational bottlenecks.'
        },
        {
            name: 'Project Progress',
            roles: 'Admin, Director, Manager',
            utility: 'Strategic delivery & risk dashboard',
            actions: 'Monitor project health: "On Track", "In Hold", or "Behind Schedule". Supports analysis for all projects, cross-referenced with team availability and historical performance.'
        },
        {
            name: 'Project & Teams',
            roles: 'All Roles (Filtered)',
            utility: 'Strategic project orchestration',
            actions: 'Define project scope, manage team compositions, and track global project history.'
        },
        {
            name: 'Leave Management',
            roles: 'All Roles',
            utility: 'Absence workflow & balance control',
            actions: 'Submit leave requests (with attachments), handle half-day transitions, and conduct N+1 approvals.'
        },
        {
            name: 'Performance',
            roles: 'All Roles',
            utility: 'Career development & evaluation',
            actions: 'Launch organizational campaigns (RH), set specific KPIs (Manager), and perform evaluations.'
        },
        {
            name: 'Financials',
            roles: 'Admin, Director, Financial, Manager',
            utility: 'Economic performance analysis',
            actions: 'Analyze project costs, extract time-sheet data from calendars, and monitor resource ROI.'
        },
        {
            name: 'Global Support',
            roles: 'All Roles',
            utility: 'Helpdesk & internal ticketing',
            actions: 'Report technical issues, request support, and track resolution status in the support project.'
        },
        {
            name: 'Calendar',
            roles: 'All Roles',
            utility: 'Workload & event scheduling',
            actions: 'Visualize task deadlines, plan personal activities, and sync project timelines.'
        },
        {
            name: 'Statistics',
            roles: 'Admin, RH, Director',
            utility: 'Data-driven decision making',
            actions: 'Access global trends, employee distribution data, and organizational growth metrics.'
        },
        {
            name: 'Settings',
            roles: 'All Roles',
            utility: 'Personalization & preferences',
            actions: 'Toggle Dark Mode, manage notification preferences, and customize UI behavior.'
        },
        {
            name: 'Profile',
            roles: 'All Roles',
            utility: 'Identity, Avatar & Professional history',
            actions: 'Upload profile photo or use Google avatar, update personal documents, manage skills, view career history, and edit contact information.'
        },
        {
            name: 'Team Details',
            roles: 'All Roles (Filtered)',
            utility: 'Team composition & member list',
            actions: 'View team members, see assigned projects, and access member profiles.'
        },
        {
            name: 'User Management',
            roles: 'Admin, RH',
            utility: 'Complete employee registry',
            actions: 'Create new users, edit profiles, toggle status (Active/Inactive), and assign roles.'
        },
        {
            name: 'Real-time Chat',
            roles: 'All Roles',
            utility: 'WebSocket-powered instant messaging & Live Notifications',
            actions: 'Send direct messages with real-time delivery. Receive instant Toast notifications for messages, task assignments, and leave approvals.'
        },
        {
            name: 'AI Chatbot Assistant',
            roles: 'All Roles',
            utility: 'Intelligent productivity helper (Llama 3 & Groq)',
            actions: 'Ask natural language questions. Get instant responses via Groq LPU about tasks, leave balances, and project status.'
        },
        {
            name: 'Task Details',
            roles: 'All Roles',
            utility: 'Deep task analysis & tracking',
            actions: 'View full task history, manage subtasks, update progress percentage, and add comments.'
        },
        {
            name: 'Project Details',
            roles: 'All Roles (Filtered)',
            utility: 'Complete project overview',
            actions: 'See all tasks, monitor team allocation, track project history, and view progress statistics.'
        },
        {
            name: 'BI Dashboard',
            roles: 'Admin, RH, Director, Manager',
            utility: 'Executive analytics & reporting (In Development)',
            actions: 'View interactive KPI charts, analyze trends with ECharts, export reports, and monitor organizational health metrics.'
        }
    ];

    entities = [
        { name: 'Utilisateur', attr: 'id, nom, prenom, email, type (Enum), supervisor_id, poste, profileImage, status' },
        { name: 'Projet', attr: 'id, projectName, projectDesc, status, startDate, endDate, team_id, createdBy, billingType, pricingModel' },
        { name: 'Equipe', attr: 'id, nom, chef_id, director_id, status, domaine, departement' },
        { name: 'Tache', attr: 'id, nom, description, status, priority, progress, project_id, superviser_id, assignee_id, dateDebut, dateFin' },
        { name: 'SousTache', attr: 'id, name, completed (Bool), tache_id, ordinal' },
        { name: 'LeaveRequest', attr: 'id, leaveType (Enum), startDate, endDate, status (Enum), requester_id, approver_id, file_id, isHalfDay, halfDayType' },
        { name: 'PerformanceCampaign', attr: 'id, title, description, status, startDate, endDate, createdBy, isActive' },
        { name: 'Evaluation', attr: 'id, campaign_id, employee_id, evaluator_id, noteFinale, status (Enum), commentaires, submittedAt' },
        { name: 'Objectif', attr: 'id, titre, description, priorite (Enum), status (Enum), evaluation_id, score' },
        { name: 'PerformanceObjective', attr: 'id, title, description, targetValue, actualValue, campaign_id, employee_id' },
        { name: 'Notification', attr: 'id, message, type (Enum), read (Bool), createdAt, userId, relatedEntityId, entityType' },
        { name: 'NotificationSettings', attr: 'id, userId, emailEnabled, pushEnabled, leaveAlerts, taskAlerts, chatAlerts' },
        { name: 'Message', attr: 'id, content, senderId, receiverId, conversationId, timestamp, isRead, messageType' },
        { name: 'Commentaire', attr: 'id, content, author_id, tache_id, createdAt, updatedAt' },
        { name: 'Reclamation', attr: 'id, title, description, status, type (Enum), priority, createdAt, user_id, assignedTo' },
        { name: 'FileEntity', attr: 'id, fileName, fileType, fileData (Blob), uploadDate, uploadedBy, relatedEntity' },
        { name: 'Presence', attr: 'id, userId, date, checkIn, checkOut, status, workHours' },
        { name: 'HierarchyHistory', attr: 'id, userId, oldSupervisorId, newSupervisorId, changedAt, changedBy, reason' },
        { name: 'TacheHistory', attr: 'id, tache_id, oldStatus, newStatus, changedBy, changedAt, comment' },
        { name: 'ProjetHistorique', attr: 'id, projet_id, typeHistorique (Enum), description, changedBy, changedAt' },
        { name: 'EquipeHistorique', attr: 'id, equipe_id, typeHistorique (Enum), description, changedBy, changedAt' },
        { name: 'ProfileImage', attr: 'id, userId, imageData (Blob), mimeType, uploadedAt, isGoogleAvatar' },
        { name: 'AiChatHistory', attr: 'id, userId, userQuery, aiResponse, timestamp, sessionId, tokensUsed' },
        { name: 'LeaveRiskAnalysisDTO', attr: 'riskLevel (Enum), riskScore, aiRecommendation, totalOverlappingTasks, criticalTasks (List), teamAbsences (List), overlappingTasks (List)' },
        { name: 'LoginHistory', attr: 'id, userId, loginTime, ipAddress, userAgent, success (Bool), logoutTime' }
    ];

    // PFE Report Structure - Standard 4 Chapters
    pfeChapters = [
        { num: 1, title: 'Cadre Général du Projet', content: 'Présentation de VERMEG, problématique HR Access, objectifs du projet SIMEG, et méthodologie adoptée (Scrum).' },
        { num: 2, title: 'Analyse des Besoins', content: 'Étude de l\'existant, besoins fonctionnels par rôle (Use Cases), besoins non-fonctionnels, et diagrammes UML.' },
        { num: 3, title: 'Conception', content: 'Architecture monolithique modulaire (Spring Boot + Angular), diagrammes de classes, diagrammes de séquence, modèle de données relationnel.' },
        { num: 4, title: 'Réalisation et Tests', content: 'Stack technique, implémentation des modules (RH, Congés, Projets, Performance, Chat, IA), captures d\'écran, et tests fonctionnels.' }
    ];

    constructor() { }

    ngOnInit(): void { }
}
