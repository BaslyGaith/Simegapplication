/**
 * create_html_demo.js
 * Generates simeg_demo.html — a self-contained, auto-playing demo player
 * for the SIMEG application that runs in any browser.
 *
 * Run: node create_html_demo.js
 * Output: simeg_demo.html  (~3 MB, embeds all screenshots as base64)
 */

const fs   = require('fs');
const path = require('path');

const SHOTS_DIR = path.join(__dirname, 'screenshots');
const OUT_FILE  = path.join(__dirname, 'simeg_demo.html');

/* ── Demo Storyboard ──────────────────────────────────────────────────────────
   Each entry = one slide in the demo video.
   duration : seconds the slide stays on screen
   title    : big overlay title
   caption  : subtitle / narration text shown at bottom
   role     : color theme tag (admin/manager/employee/analytics/outro)
─────────────────────────────────────────────────────────────────────────────── */
const STORYBOARD = [

  /* ══ INTRO ══ */
  {
    file: 'interface de connexion SIMEG.png',
    duration: 5,
    title: 'SIMEG Platform',
    caption: 'Bienvenue sur SIMEG — le Système Intégré de Management et d\'Engagement de VERMEG. Une plateforme ERP intelligente unifiant projets, RH, finance et communication.',
    role: 'intro'
  },

  /* ══ ADMIN ══ */
  {
    file: 'dashboard_admin.png',
    duration: 5,
    title: '👤 Administrateur',
    caption: 'Tableau de bord Administrateur : vue 360° de l\'entreprise. KPIs temps réel — projets actifs, absences du jour, campagnes de performance et alertes métier.',
    role: 'admin'
  },
  {
    file: 'users_management.png',
    duration: 5,
    title: 'Gestion des Utilisateurs',
    caption: 'HR Management : liste complète des collaborateurs VERMEG. L\'Admin crée des comptes, attribue les rôles RBAC (Manager, RH, Financier, Directeur, Employé) et ajuste les soldes de congé.',
    role: 'admin'
  },
  {
    file: 'user_add_form.png',
    duration: 5,
    title: 'Création d\'un Collaborateur',
    caption: 'Formulaire de création : prénom, nom, email VERMEG, département et rôle. Les identifiants sont envoyés automatiquement par email à l\'employé lors de la création du compte.',
    role: 'admin'
  },
  {
    file: 'hr_administration.png',
    duration: 5,
    title: 'Administration RH',
    caption: 'Tableau de bord RH centralisé : ajustement des soldes de congé, suivi des évaluations en cours et audit global des absences à l\'échelle de l\'entreprise.',
    role: 'admin'
  },
  {
    file: 'hr_leaves_tab.png',
    duration: 4,
    title: 'Soldes de Congé',
    caption: 'L\'Admin visualise et ajuste les soldes individuels : congés annuels, maladie, RTT. Chaque modification est tracée dans l\'audit log de la plateforme.',
    role: 'admin'
  },
  {
    file: 'hr_performance_evaluations.png',
    duration: 4,
    title: 'Évaluations — Vue Admin',
    caption: 'Vue complète des fiches d\'évaluation SMART de tous les collaborateurs, avec accès aux détails de chaque campagne et export des résultats.',
    role: 'admin'
  },
  {
    file: 'orgchart_view.png',
    duration: 5,
    title: 'Organigramme Interactif',
    caption: 'Organigramme dynamique de VERMEG. Chaque nœud est cliquable et affiche le profil complet du collaborateur, sa ligne hiérarchique N+1 et ses informations de contact.',
    role: 'admin'
  },
  {
    file: 'SIMEG_Org_Reassign.png',
    duration: 4,
    title: 'Réassignation Hiérarchique',
    caption: 'L\'Admin peut réassigner des membres entre équipes, nommer de nouveaux responsables et modifier les lignes hiérarchiques utilisées pour l\'approbation des congés.',
    role: 'admin'
  },
  {
    file: 'settings_page.png',
    duration: 4,
    title: 'Paramètres & Personnalisation',
    caption: 'Paramètres utilisateur : thème sombre/clair, langue, préférences de notifications et configuration de l\'interface personnalisée pour chaque collaborateur.',
    role: 'admin'
  },

  /* ══ MANAGER ══ */
  {
    file: 'home_manager.png',
    duration: 5,
    title: '🗂️ Manager',
    caption: 'Tableau de bord Manager : KPIs opérationnels personnalisés — projets actifs, tâches en retard dans l\'équipe, charge des membres et budget consommé vs alloué.',
    role: 'manager'
  },
  {
    file: 'project_list.png',
    duration: 5,
    title: 'Gestion des Projets',
    caption: 'Liste centralisée de tous les engagements. Chaque projet affiche son taux d\'avancement visuel, le budget alloué, l\'équipe assignée et la date cible de livraison.',
    role: 'manager'
  },
  {
    file: 'project_detail_manager.png',
    duration: 4,
    title: 'Détail du Projet',
    caption: 'Vue détaillée d\'un projet : backlog complet, métriques d\'avancement, liste des membres et historique des événements. Le Manager pilote tout depuis cet espace.',
    role: 'manager'
  },
  {
    file: 'kanban_board.png',
    duration: 6,
    title: 'Tableau Kanban Agile',
    caption: 'Le tableau Kanban agile organise les tâches en colonnes : À faire, En cours, Terminé, Bloqué. Glisser-déposer pour mettre à jour le statut en temps réel et recalculer la progression du projet.',
    role: 'manager'
  },
  {
    file: 'task_detail.png',
    duration: 5,
    title: 'Fiche Tâche Détaillée',
    caption: 'Fiche tâche complète : titre, description, assignataire, deadline, priorité et pièces jointes. L\'Audit Trail retrace chaque modification avec horodatage — traçabilité totale.',
    role: 'manager'
  },
  {
    file: 'task_detail_subtasks.png',
    duration: 5,
    title: 'Sous-tâches & Décomposition',
    caption: 'Décomposition hiérarchique : chaque tâche peut être découpée en sous-tâches avec leurs propres assignataires et deadlines. La progression parent se calcule automatiquement.',
    role: 'manager'
  },
  {
    file: 'task_requests_employe.png',
    duration: 4,
    title: 'Task Requests',
    caption: 'Système de Task Requests : les collaborateurs soumettent des demandes de travail au Manager. Celui-ci accepte, refuse ou réassigne — contrôle total sur la charge de l\'équipe.',
    role: 'manager'
  },
  {
    file: 'equipe_teams.png',
    duration: 4,
    title: 'Gestion des Équipes',
    caption: 'Module Équipes : constitution et gestion des équipes projet. Nomination du Team Leader, ajout des membres, définition du département et suivi de la charge collective.',
    role: 'manager'
  },
  {
    file: 'team_details.png',
    duration: 4,
    title: 'Détail d\'une Équipe',
    caption: 'Vue détaillée d\'une équipe : liste des membres avec leurs rôles, disponibilités et charge actuelle. Outil essentiel pour équilibrer les ressources entre projets.',
    role: 'manager'
  },
  {
    file: 'gantt_view.png',
    duration: 6,
    title: 'Diagramme de Gantt',
    caption: 'Vue Gantt temporelle stratégique : chaque barre représente une tâche positionnée sur sa timeline avec ses dates de début et fin. Filtre mensuel pour le pilotage du planning. Détection visuelle des chevauchements.',
    role: 'manager'
  },
  {
    file: 'gantt_export_csv.png',
    duration: 4,
    title: 'Export CSV du Planning',
    caption: 'Export CSV du Gantt : génération d\'un fichier de planning partageable avec les équipes externes, les PMO et les clients. Format standard compatible Excel et MS Project.',
    role: 'manager'
  },
  {
    file: 'financial_management.png',
    duration: 5,
    title: '💰 Gestion Financière',
    caption: 'Cockpit financier : sélectionnez un projet pour voir tous les TJM par tâche, le modèle de facturation et le budget total consommé. Résumé en haut : coût total, tâches facturables, taux de completion.',
    role: 'manager'
  },
  {
    file: 'financial_detail.png',
    duration: 5,
    title: 'Détail TJM par Tâche',
    caption: 'Détail financier : chaque tâche affiche son Taux Journalier Moyen (TJM), son modèle — Time & Material ou Forfait — et le coût calculé automatiquement (TJM × jours estimés).',
    role: 'manager'
  },
  {
    file: 'financial_export_excel.png',
    duration: 4,
    title: 'Export Rapport Financier',
    caption: 'Export Excel du rapport financier : générez un fichier comptable complet avec tous les TJM, coûts par tâche et total projet. Prêt pour l\'intégration dans les outils comptables de VERMEG.',
    role: 'manager'
  },
  {
    file: 'calendar_page.png',
    duration: 5,
    title: 'Calendrier d\'Équipe',
    caption: 'Calendrier mensuel d\'équipe : visualisation unifiée des tâches planifiées, congés approuvés et événements RH. Outil central pour anticiper les conflits de planning et les périodes de sous-charge.',
    role: 'manager'
  },
  {
    file: 'calendar_export_panel.png',
    duration: 5,
    title: 'Export Calendrier Multi-format',
    caption: 'Panneau d\'export calendrier : choisissez le périmètre (utilisateur, équipe ou toute l\'organisation), le format CSV ou Excel, et la plage de dates. Idéal pour les rapports de présence.',
    role: 'manager'
  },
  {
    file: 'global_support.png',
    duration: 4,
    title: 'Global Support — Helpdesk',
    caption: 'Helpdesk centralisé : demandes IT, certificats RH, questions administratives. Chaque ticket est routé automatiquement vers le responsable compétent avec suivi OPEN → IN PROGRESS → CLOSED.',
    role: 'manager'
  },
  {
    file: 'support_new_request.png',
    duration: 4,
    title: 'Soumission d\'un Ticket Support',
    caption: 'Formulaire de ticket : catégorie, description et priorité. Le collaborateur est notifié à chaque changement de statut. Le Manager traite et clôture depuis son espace de supervision.',
    role: 'manager'
  },

  /* ══ COLLABORATEUR ══ */
  {
    file: 'home_employe.png',
    duration: 5,
    title: '👩‍💼 Collaborateur',
    caption: 'Tableau de bord Collaborateur : résumé personnalisé — mes tâches actives, mon solde de congés par type, statut de ma campagne d\'évaluation et mes dernières notifications.',
    role: 'employee'
  },
  {
    file: 'leave_management.png',
    duration: 4,
    title: 'Mes Congés — Soldes',
    caption: 'Module Congés : consultation du solde détaillé par type — congés annuels, maladie, RTT, congé exceptionnel. Historique complet de toutes les demandes passées et en cours.',
    role: 'employee'
  },
  {
    file: 'leave_new_request_form.png',
    duration: 5,
    title: 'Soumission d\'une Demande',
    caption: 'Formulaire de demande de congé : type, dates de début et fin avec option demi-journée (matin ou après-midi), motif et pièce justificative. La demande est envoyée au manager N+1 avec notification automatique.',
    role: 'employee'
  },
  {
    file: 'leave_submitted_confirmation.png',
    duration: 4,
    title: 'Demande Soumise',
    caption: 'Confirmation de soumission : la demande passe au statut PENDING. Le Manager N+1 reçoit une notification et peut approuver ou refuser depuis son tableau de bord.',
    role: 'employee'
  },
  {
    file: 'leave_pending_approvals.png',
    duration: 4,
    title: 'Approbations en Attente',
    caption: 'Vue Manager : toutes les demandes de congé en attente d\'approbation. Approve ou Refuse en un clic. La décision notifie instantanément l\'employé et met à jour son solde si approuvée.',
    role: 'employee'
  },
  {
    file: 'leave_calendar.png',
    duration: 4,
    title: 'Calendrier des Absences',
    caption: 'Calendrier des absences d\'équipe : visibilité sur les congés de tous les membres. Le collaborateur planifie ses demandes sans créer de conflits avec les périodes chargées.',
    role: 'employee'
  },
  {
    file: 'leave_risk_analysis_final.png',
    duration: 5,
    title: '🤖 Analyse de Risque IA',
    caption: 'Analyse de risque IA : l\'assistant identifie automatiquement les périodes à risque — chevauchements d\'absences critiques, sous-staffing détecté, conflits de deadline. Aide à la décision RH augmentée.',
    role: 'employee'
  },
  {
    file: 'leave_all_requests.png',
    duration: 4,
    title: 'Toutes les Demandes (RH)',
    caption: 'Vue RH globale : toutes les demandes soumises dans l\'organisation avec filtres par statut, département et période. Espace de gouvernance centrale des absences à l\'échelle de VERMEG.',
    role: 'employee'
  },
  {
    file: 'leave_export.png',
    duration: 4,
    title: 'Export RH des Congés',
    caption: 'Export Excel du rapport RH : toutes les demandes avec dates, types, statuts et noms. Format standardisé pour l\'intégration dans les outils de paie et les rapports RH semestriels.',
    role: 'employee'
  },
  {
    file: 'performance_campaign_modal.png',
    duration: 4,
    title: '📊 Campagne de Performance',
    caption: 'L\'Administrateur RH lance une nouvelle campagne d\'évaluation SMART via ce formulaire modal. Une seule campagne peut être active à la fois — le système désactive automatiquement la précédente.',
    role: 'employee'
  },
  {
    file: 'performance_my_objectives.png',
    duration: 5,
    title: 'Mes Objectifs SMART',
    caption: 'Fiche d\'évaluation SMART personnelle : objectifs définis, pondération de chaque critère (somme = 100%), score auto-évalué et score manager. Soumission de la fiche déclenchée par le collaborateur.',
    role: 'employee'
  },
  {
    file: 'performance_team_status.png',
    duration: 4,
    title: 'Suivi d\'Équipe — Validation',
    caption: 'Vue Manager/RH : statut d\'avancement des fiches de toute l\'équipe — NOT STARTED, SUBMITTED, VALIDATED. Moteur de recherche et filtres pour localiser rapidement un collaborateur.',
    role: 'employee'
  },
  {
    file: 'performance_history.png',
    duration: 4,
    title: 'Historique des Campagnes',
    caption: 'Archive des campagnes passées : période, score global moyen de l\'équipe et scores individuels. Traçabilité sur plusieurs cycles annuels pour identifier les tendances de performance.',
    role: 'employee'
  },
  {
    file: 'performance_export.png',
    duration: 4,
    title: 'Export Rapport Performance',
    caption: 'Export du rapport de performance : synthèse des scores et objectifs SMART par campagne et par collaborateur. Prêt pour les comités RH et les entretiens annuels.',
    role: 'employee'
  },

  /* ══ AI & ANALYTICS ══ */
  {
    file: 'simeg_ai_chat.png',
    duration: 6,
    title: '🤖 Assistant IA SIMEG',
    caption: 'SIMEG AI : assistant conversationnel contextuel propulsé par Llama 3 de Groq. Comprend le langage naturel en français et en anglais. Répond aux questions métier en interrogeant directement la base MySQL — soldes congés, tâches en retard, KPIs d\'équipe.',
    role: 'analytics'
  },
  {
    file: 'simeg_ai_chat_leave.png',
    duration: 5,
    title: 'IA — Requête Congés',
    caption: '"Quel est mon solde de congés annuels ?" — L\'IA répond instantanément avec les données réelles : solde actuel, historique des demandes et recommandations contextuelles personnalisées pour chaque utilisateur.',
    role: 'analytics'
  },
  {
    file: 'home_director.png',
    duration: 4,
    title: '📈 Tableau de Bord Directeur',
    caption: 'Dashboard Directeur : vision stratégique globale — portefeuille de projets, métriques RH agrégées, performance financière et alertes critiques. Point d\'entrée du cockpit décisionnel.',
    role: 'analytics'
  },
  {
    file: 'statistics_director.png',
    duration: 4,
    title: 'Statistiques SIMEG',
    caption: 'Module Statistiques : indicateurs synthétiques multi-dimensionnels — projets en cours, taux d\'absentéisme, scores performance moyens et budget consommé global par département.',
    role: 'analytics'
  },
  {
    file: 'Integration Power BI SIMEG.png',
    duration: 6,
    title: '📊 Cockpit Power BI',
    caption: 'Tableaux de bord Power BI intégrés nativement via iFrame Embed. Connexion DirectQuery MySQL — données toujours à jour sans extraction. KPIs Projets, Capital Humain et Finance en un seul écran. Accès contrôlé par rôle RBAC.',
    role: 'analytics'
  },
  {
    file: 'statistics_powerbi.png',
    duration: 5,
    title: 'Power BI — Vue Détaillée',
    caption: 'Vue complète du tableau de bord Power BI embarqué : taux de completion par projet, absentéisme mensuel, scores SMART par campagne et analyse financière TJM. Mesures calculées via formules DAX en temps réel.',
    role: 'analytics'
  },
  {
    file: 'simeg_messenger.png',
    duration: 5,
    title: '💬 SIMEG Messenger',
    caption: 'Messagerie interne instantanée via WebSocket STOMP. Liste des contacts avec statut de présence, conversations actives et double coche bleue (lu). Toutes les communications restent dans SIMEG — sécurisées et persistées.',
    role: 'analytics'
  },
  {
    file: 'notifications_open.png',
    duration: 5,
    title: '🔔 Notifications Push',
    caption: 'Centre de notifications WebSocket : congé approuvé, tâche assignée, message reçu, campagne démarrée, modification de projet. Badge rouge = non-lu. Un clic navigue directement vers l\'entité concernée.',
    role: 'analytics'
  },
  {
    file: 'notifications_center.png',
    duration: 4,
    title: 'Types d\'Événements',
    caption: 'Tous les événements métiers transverses sont capturés : RH, Projets, Performance, Finance, Communication. Le centre de notifications est le fil conducteur de toute l\'activité SIMEG.',
    role: 'analytics'
  },

  /* ══ OUTRO ══ */
  {
    file: 'home_dashboard.png',
    duration: 6,
    title: '🏆 SIMEG — Executive Command Center',
    caption: 'SIMEG transforme VERMEG : une plateforme intelligente qui unifie projets agiles, ressources humaines, finance, IA conversationnelle et analytics Power BI. Développé dans le cadre du PFE ESPRIT × VERMEG 2025–2026.',
    role: 'outro'
  },
  {
    file: 'simeg_logo.png',
    duration: 5,
    title: 'SIMEG Platform',
    caption: 'PFE 2025–2026 | ESPRIT × VERMEG | Mohamed Gaith Basly',
    role: 'outro'
  },

];

/* ── Role colour themes ──────────────────────────────────────────────────── */
const ROLE_COLORS = {
  intro:     { bg: '#1a1a2e', accent: '#e94560', text: '#ffffff' },
  admin:     { bg: '#16213e', accent: '#c0392b', text: '#ffffff' },
  manager:   { bg: '#0f3460', accent: '#e94560', text: '#ffffff' },
  employee:  { bg: '#1b262c', accent: '#00b4d8', text: '#ffffff' },
  analytics: { bg: '#10002b', accent: '#7b2d8b', text: '#ffffff' },
  outro:     { bg: '#0d0d0d', accent: '#c0392b', text: '#ffffff' },
};

/* ── Load image as base64 ──────────────────────────────────────────────────── */
function imgToBase64(filename) {
  const p = path.join(SHOTS_DIR, filename);
  if (!fs.existsSync(p)) {
    console.warn(`  ⚠ Missing: ${filename}`);
    return null;
  }
  const data = fs.readFileSync(p);
  return 'data:image/png;base64,' + data.toString('base64');
}

/* ── Build slides data ─────────────────────────────────────────────────────── */
console.log('📦 Loading screenshots…');
const slides = [];
for (const s of STORYBOARD) {
  const b64 = imgToBase64(s.file);
  if (b64) {
    slides.push({ ...s, src: b64, colors: ROLE_COLORS[s.role] || ROLE_COLORS.intro });
    process.stdout.write('  ✓ ' + s.file + '\n');
  }
}
console.log(`\n✅ ${slides.length}/${STORYBOARD.length} slides loaded`);

/* ── Generate HTML ─────────────────────────────────────────────────────────── */
const totalDuration = slides.reduce((acc, s) => acc + s.duration, 0);

const slidesJson = JSON.stringify(slides.map(s => ({
  src: s.src,
  duration: s.duration,
  title: s.title,
  caption: s.caption,
  colors: s.colors,
})));

const html = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>SIMEG Platform — Demo Video</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    background: #0d0d0d;
    font-family: 'Segoe UI', system-ui, sans-serif;
    overflow: hidden;
    width: 100vw; height: 100vh;
    display: flex; flex-direction: column;
  }

  /* ── Player container ── */
  #player {
    position: relative;
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
  }

  /* ── Slide image ── */
  .slide {
    position: absolute; inset: 0;
    display: flex; align-items: center; justify-content: center;
    opacity: 0;
    transition: opacity 0.6s ease;
  }
  .slide.active { opacity: 1; }
  .slide img {
    max-width: 100%; max-height: calc(100vh - 130px);
    object-fit: contain;
    border-radius: 4px;
    box-shadow: 0 8px 40px rgba(0,0,0,0.8);
  }

  /* ── Role banner (top-left) ── */
  #role-banner {
    position: absolute; top: 12px; left: 16px;
    padding: 6px 16px;
    border-radius: 20px;
    font-size: 13px; font-weight: 700;
    letter-spacing: 1px; text-transform: uppercase;
    transition: background 0.5s, color 0.5s;
    z-index: 10;
  }

  /* ── Slide title (overlay center-top) ── */
  #slide-title {
    position: absolute; top: 14px;
    width: 100%; text-align: center;
    font-size: 22px; font-weight: 800;
    color: #fff;
    text-shadow: 0 2px 12px rgba(0,0,0,0.9);
    letter-spacing: 0.5px;
    padding: 0 200px;
    z-index: 10;
    transition: opacity 0.3s;
  }

  /* ── Slide counter (top-right) ── */
  #counter {
    position: absolute; top: 14px; right: 16px;
    font-size: 13px; color: rgba(255,255,255,0.6);
    z-index: 10;
  }

  /* ── Caption bar ── */
  #caption-bar {
    background: linear-gradient(90deg, rgba(20,20,30,0.97) 0%, rgba(30,30,45,0.97) 100%);
    padding: 12px 24px 10px;
    border-top: 2px solid transparent;
    transition: border-color 0.5s;
    min-height: 72px;
    display: flex; align-items: center;
  }
  #caption-text {
    color: #e8e8f0;
    font-size: 14.5px;
    line-height: 1.55;
    max-width: 1200px;
    margin: 0 auto;
    text-align: center;
  }

  /* ── Progress bar ── */
  #progress-container {
    height: 4px;
    background: rgba(255,255,255,0.1);
    position: relative;
  }
  #progress-bar {
    height: 100%;
    width: 0%;
    transition: width 0.1s linear;
  }
  #slide-progress {
    position: absolute; top: 0; left: 0;
    height: 100%; width: 0%;
    background: rgba(255,255,255,0.25);
    transition: width linear;
  }

  /* ── Controls ── */
  #controls {
    display: flex; align-items: center; justify-content: center;
    gap: 12px;
    padding: 8px 20px;
    background: #0a0a0a;
  }
  .ctrl-btn {
    background: rgba(255,255,255,0.08);
    border: 1px solid rgba(255,255,255,0.15);
    color: #ddd;
    padding: 6px 18px;
    border-radius: 6px;
    cursor: pointer;
    font-size: 13px;
    transition: background 0.2s;
  }
  .ctrl-btn:hover { background: rgba(255,255,255,0.18); }
  #play-btn { min-width: 80px; font-weight: 700; }
  #speed-btn { font-size: 12px; }
  #time-info {
    color: rgba(255,255,255,0.5);
    font-size: 12px;
    min-width: 90px;
    text-align: center;
  }

  /* ── Thumbnail strip ── */
  #thumb-strip {
    display: flex; gap: 4px;
    padding: 6px 12px;
    background: #0a0a0a;
    overflow-x: auto;
    scrollbar-width: thin;
    scrollbar-color: #333 transparent;
  }
  .thumb {
    flex-shrink: 0;
    width: 68px; height: 40px;
    object-fit: cover;
    border-radius: 3px;
    opacity: 0.45;
    cursor: pointer;
    border: 2px solid transparent;
    transition: opacity 0.2s, border-color 0.2s;
  }
  .thumb.active { opacity: 1; border-color: #e94560; }
  .thumb:hover { opacity: 0.85; }
</style>
</head>
<body>

<div id="player">
  <div id="role-banner">SIMEG</div>
  <div id="slide-title">SIMEG Platform</div>
  <div id="counter">1 / ${slides.length}</div>
  <div id="slides-wrapper"></div>
</div>

<div id="progress-container">
  <div id="progress-bar"></div>
  <div id="slide-progress"></div>
</div>

<div id="caption-bar" style="border-color: #e94560">
  <div id="caption-text">Chargement…</div>
</div>

<div id="controls">
  <button class="ctrl-btn" onclick="prevSlide()">⏮ Prev</button>
  <button class="ctrl-btn" id="play-btn" onclick="togglePlay()">⏸ Pause</button>
  <button class="ctrl-btn" onclick="nextSlide()">Next ⏭</button>
  <div id="time-info">0:00 / ${Math.floor(totalDuration/60)}:${String(totalDuration%60).padStart(2,'0')}</div>
  <button class="ctrl-btn" id="speed-btn" onclick="cycleSpeed()">1× Speed</button>
  <button class="ctrl-btn" onclick="toggleFullscreen()">⛶ Fullscreen</button>
</div>

<div id="thumb-strip"></div>

<script>
const SLIDES = ${slidesJson};
const TOTAL_DURATION = ${totalDuration};

let current = 0;
let playing = true;
let speed = 1;
let timer = null;
let elapsed = 0;
let slideElapsed = 0;

const wrapper = document.getElementById('slides-wrapper');
const thumbStrip = document.getElementById('thumb-strip');

/* ── Build DOM elements for each slide ── */
SLIDES.forEach((s, i) => {
  // Slide div
  const div = document.createElement('div');
  div.className = 'slide' + (i === 0 ? ' active' : '');
  div.id = 'slide-' + i;
  const img = document.createElement('img');
  img.src = s.src;
  img.alt = s.title;
  div.appendChild(img);
  wrapper.appendChild(div);

  // Thumbnail
  const th = document.createElement('img');
  th.src = s.src;
  th.className = 'thumb' + (i === 0 ? ' active' : '');
  th.id = 'thumb-' + i;
  th.title = s.title;
  th.onclick = () => goTo(i);
  thumbStrip.appendChild(th);
});

function goTo(idx) {
  document.getElementById('slide-' + current)?.classList.remove('active');
  document.getElementById('thumb-' + current)?.classList.remove('active');
  current = Math.max(0, Math.min(idx, SLIDES.length - 1));
  document.getElementById('slide-' + current)?.classList.add('active');
  const th = document.getElementById('thumb-' + current);
  th?.classList.add('active');
  th?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  slideElapsed = 0;
  updateUI();
}

function updateUI() {
  const s = SLIDES[current];
  document.getElementById('slide-title').textContent = s.title;
  document.getElementById('caption-text').textContent = s.caption;
  document.getElementById('counter').textContent = (current+1) + ' / ' + SLIDES.length;
  document.getElementById('role-banner').textContent = s.title.replace(/^[^a-zA-Z0-9]*/, '').split(' ')[0];
  document.getElementById('role-banner').style.background = s.colors.accent;
  document.getElementById('role-banner').style.color = s.colors.text;
  document.getElementById('caption-bar').style.borderColor = s.colors.accent;
  document.getElementById('progress-bar').style.background = s.colors.accent;

  const totalElapsed = SLIDES.slice(0, current).reduce((a, x) => a + x.duration, 0) + slideElapsed;
  const globalPct = (totalElapsed / TOTAL_DURATION) * 100;
  document.getElementById('progress-bar').style.width = globalPct + '%';

  const slidePct = (slideElapsed / s.duration) * 100;
  const slideStart = SLIDES.slice(0, current).reduce((a, x) => a + x.duration, 0);
  const slideStartPct = (slideStart / TOTAL_DURATION) * 100;
  const slideWidthPct = (s.duration / TOTAL_DURATION) * 100;
  document.getElementById('slide-progress').style.left = slideStartPct + '%';
  document.getElementById('slide-progress').style.width = (slideWidthPct * (slideElapsed / s.duration)) + '%';

  const total = Math.floor(totalElapsed);
  const m = Math.floor(total/60), sec = total % 60;
  document.getElementById('time-info').textContent =
    m + ':' + String(sec).padStart(2,'0') + ' / ' +
    Math.floor(TOTAL_DURATION/60) + ':' + String(TOTAL_DURATION%60).padStart(2,'0');
}

function tick() {
  if (!playing) return;
  const s = SLIDES[current];
  slideElapsed += 0.1 * speed;
  if (slideElapsed >= s.duration) {
    if (current < SLIDES.length - 1) {
      goTo(current + 1);
    } else {
      playing = false;
      document.getElementById('play-btn').textContent = '▶ Play';
      slideElapsed = s.duration;
    }
  }
  updateUI();
}

function togglePlay() {
  playing = !playing;
  document.getElementById('play-btn').textContent = playing ? '⏸ Pause' : '▶ Play';
}

function nextSlide() { if (current < SLIDES.length-1) goTo(current+1); }
function prevSlide() { if (current > 0) goTo(current-1); }

function cycleSpeed() {
  const speeds = [0.5, 1, 1.5, 2, 3];
  const idx = speeds.indexOf(speed);
  speed = speeds[(idx + 1) % speeds.length];
  document.getElementById('speed-btn').textContent = speed + '× Speed';
}

function toggleFullscreen() {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen();
  else document.exitFullscreen();
}

// Keyboard shortcuts
document.addEventListener('keydown', e => {
  if (e.key === ' ') { e.preventDefault(); togglePlay(); }
  if (e.key === 'ArrowRight') nextSlide();
  if (e.key === 'ArrowLeft') prevSlide();
  if (e.key === 'f' || e.key === 'F') toggleFullscreen();
});

// Start
goTo(0);
timer = setInterval(tick, 100);
</script>
</body>
</html>`;

fs.writeFileSync(OUT_FILE, html, 'utf8');
const sizeMB = (fs.statSync(OUT_FILE).size / 1024 / 1024).toFixed(1);
console.log(`\n🎬 Demo saved: simeg_demo.html  (${sizeMB} MB)`);
console.log(`   ${slides.length} slides · ${Math.floor(totalDuration/60)}m ${totalDuration%60}s total`);
console.log('\n📌 Open in Chrome/Edge for best experience.');
console.log('   Controls: Space=play/pause  ←→=prev/next  F=fullscreen');
console.log('   Speed: 0.5×  1×  1.5×  2×  3×');
