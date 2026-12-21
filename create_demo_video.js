/**
 * SIMEG Platform — Full Demo Video Script
 * =========================================
 * Records a ~12-minute walkthrough covering all roles:
 *   Admin, Manager, Collaborateur (Employee), RH, Directeur
 *
 * Produces: simeg_demo.webm  (recorded in-browser via CDP screencast)
 *
 * NARRATION GUIDE (timestamps approx):
 *  0:00 – Login page — "Bienvenue sur SIMEG, la plateforme ERP de VERMEG"
 *  0:20 – Admin Dashboard — "Rôle Administrateur : configuration globale"
 *  1:00 – HR Management — "Gestion des utilisateurs et des équipes"
 *  2:30 – Org Chart — "Organigramme dynamique de l'entreprise"
 *  3:00 – Manager login — "Rôle Manager : pilotage des projets"
 *  3:30 – Projects list — "Vue centralisée de tous les engagements"
 *  4:00 – Kanban board — "Gestion agile des tâches"
 *  4:45 – Task detail — "Fiche tâche complète avec sous-tâches"
 *  5:15 – Gantt chart — "Planning temporel et détection des chevauchements"
 *  5:50 – Financial — "Pilotage financier TJM et budget"
 *  6:30 – Calendar export — "Export calendrier multi-format"
 *  7:00 – Employee login — "Rôle Collaborateur : travail quotidien"
 *  7:30 – Leave request — "Soumission d'une demande de congé"
 *  8:15 – Performance — "Évaluation SMART personnelle"
 *  8:50 – AI Chat — "Assistant IA SIMEG contextuel"
 *  9:30 – Statistics/BI — "Cockpit décisionnel Power BI"
 * 10:00 – Messenger — "Messagerie interne temps réel"
 * 10:40 – Notifications — "Centre de notifications WebSocket"
 * 11:10 – Support — "Helpdesk Global Support"
 * 11:45 – Fin — "SIMEG : votre centre de commande intelligent"
 */

const puppeteer = require('puppeteer');
const path = require('path');
const BASE = 'http://localhost:4200';
const OUT  = path.join(__dirname, 'simeg_demo.webm');
const wait = ms => new Promise(r => setTimeout(r, ms));

const ADMIN    = { email: 'vermeghelp@gmail.com',   pass: 'vermeghelp@26' };
const MANAGER  = { email: 'kmazhoudi@vermeg.com',   pass: 'Simeg@2025!' };
const EMPLOYEE = { email: 'ilabidi@vermeg.com',     pass: 'Simeg@2025!' };

/* ── helpers ─────────────────────────────────────────────────────────────── */
async function loginAs(page, creds) {
  await page.goto(BASE + '/login', { waitUntil: 'networkidle2', timeout: 30000 });
  await wait(1200);
  await page.click('input[type="email"]', { clickCount: 3 });
  await page.type('input[type="email"]', creds.email, { delay: 60 });
  await wait(300);
  await page.click('input[type="password"]', { clickCount: 3 });
  await page.type('input[type="password"]', creds.pass, { delay: 60 });
  await wait(500);
  await page.evaluate(() => {
    Array.from(document.querySelectorAll('button'))
      .find(b => b.type === 'submit' || /sign in|connexion/i.test(b.textContent))?.click();
  });
  await wait(4500); // wait for redirect + dashboard load
}

async function go(page, route, pause = 3000) {
  await page.goto(BASE + route, { waitUntil: 'domcontentloaded', timeout: 25000 });
  await wait(pause);
}

async function smoothScroll(page, distance = 400) {
  await page.evaluate((d) => window.scrollBy({ top: d, behavior: 'smooth' }), distance);
  await wait(1200);
  await page.evaluate((d) => window.scrollBy({ top: -d, behavior: 'smooth' }), distance);
  await wait(800);
}

async function clickIfExists(page, selector, pause = 1000) {
  try {
    await page.waitForSelector(selector, { timeout: 3000 });
    await page.click(selector);
    await wait(pause);
  } catch (_) {}
}

async function logout(page) {
  try {
    // Try clicking avatar/profile menu then logout
    const avatarClicked = await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button, img, .avatar, [class*="avatar"], [class*="profile"]'))
        .find(el => el.className && /avatar|profile|user/i.test(el.className));
      if (btn) { btn.click(); return true; }
      return false;
    });
    if (avatarClicked) {
      await wait(800);
      await page.evaluate(() => {
        const logoutBtn = Array.from(document.querySelectorAll('button, a, li'))
          .find(el => /logout|sign out|déconnexion/i.test(el.textContent));
        if (logoutBtn) logoutBtn.click();
      });
      await wait(2000);
    }
  } catch (_) {}
  // Fallback: clear storage and go to login
  await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
  await wait(500);
}

/* ════════════════════════════════════════════════════════════════════════════
   MAIN
   ════════════════════════════════════════════════════════════════════════════ */
(async () => {
  console.log('🎬 Launching SIMEG demo recording…');

  const browser = await puppeteer.launch({
    headless: true,
    defaultViewport: { width: 1440, height: 900 },
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900',
           '--disable-web-security', '--disable-features=IsolateOrigins']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  page.on('dialog', async d => { try { await d.dismiss(); } catch (_) {} });

  // ── START RECORDING ────────────────────────────────────────────────────
  console.log('⏺  Recording started → ' + OUT);
  const recorder = await page.screencast({ path: OUT });

  /* ══════════════════════════════════════════════════════════════════════
     SCENE 1 : Login Page  (0:00 – 0:20)
     "Bienvenue sur SIMEG, la plateforme ERP intelligente de VERMEG.
      SIMEG centralise la gestion des projets, des ressources humaines,
      de la performance et de la communication au sein de l'entreprise."
     ══════════════════════════════════════════════════════════════════════ */
  console.log('\n▶ Scene 1: Login page');
  await page.goto(BASE + '/login', { waitUntil: 'networkidle2', timeout: 30000 });
  await wait(3500);

  /* ══════════════════════════════════════════════════════════════════════
     SCENE 2 : ADMIN — Organisation & Utilisateurs  (0:20 – 3:00)
     "Connectons-nous en tant qu'Administrateur VERMEG.
      L'Administrateur dispose d'un accès complet à toutes les
      fonctionnalités de la plateforme."
     ══════════════════════════════════════════════════════════════════════ */
  console.log('\n▶ Scene 2: Admin login');
  await page.click('input[type="email"]', { clickCount: 3 });
  await page.type('input[type="email"]', ADMIN.email, { delay: 70 });
  await wait(400);
  await page.click('input[type="password"]', { clickCount: 3 });
  await page.type('input[type="password"]', ADMIN.pass, { delay: 70 });
  await wait(600);
  await page.evaluate(() => {
    Array.from(document.querySelectorAll('button'))
      .find(b => b.type === 'submit' || /sign in|connexion/i.test(b.textContent))?.click();
  });
  await wait(5000);

  // Admin Dashboard
  console.log('   Admin dashboard');
  // "Voici le tableau de bord Administrateur. Il offre une vue 360°
  //  sur l'activité de l'entreprise : projets actifs, employés en congé,
  //  campagnes de performance en cours et alertes métier."
  await wait(3000);
  await smoothScroll(page, 300);

  // HR Management — Users
  console.log('   HR Management → Users');
  await go(page, '/HRManagement', 3000);
  // "La section Gestion RH permet à l'Administrateur de gérer l'ensemble
  //  des collaborateurs VERMEG : création de comptes, attribution des rôles,
  //  modification du profil et gestion des soldes de congé."
  await smoothScroll(page, 300);
  await wait(2000);

  // Click Employees tab if it exists
  await page.evaluate(() => {
    const tab = Array.from(document.querySelectorAll('[role="tab"], button'))
      .find(t => /employ|utilisateur|employee/i.test(t.textContent));
    if (tab) tab.click();
  });
  await wait(2000);
  await smoothScroll(page, 400);

  // Open "Add User" form to show it
  console.log('   Show add user form');
  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button'))
      .find(b => /add|ajouter|new user|nouvel/i.test(b.textContent));
    if (btn) btn.click();
  });
  await wait(2500);
  // "Ici, l'Administrateur peut créer un nouveau collaborateur en
  //  renseignant son prénom, nom, email, département et rôle dans SIMEG."
  await page.keyboard.press('Escape');
  await wait(1000);

  // Performance tab in HR
  await page.evaluate(() => {
    const tab = Array.from(document.querySelectorAll('[role="tab"], button'))
      .find(t => /performance|eval/i.test(t.textContent));
    if (tab) tab.click();
  });
  await wait(2500);
  // "L'onglet Performance permet de suivre toutes les évaluations SMART
  //  des collaborateurs, avec accès aux détails de chaque fiche."
  await smoothScroll(page, 300);

  // Org Chart
  console.log('   Org chart');
  await go(page, '/OrgChart', 3000);
  // "L'organigramme interactif de VERMEG affiche la hiérarchie complète
  //  de l'entreprise. En cliquant sur un nœud, on voit le profil complet
  //  de chaque collaborateur et ses liens hiérarchiques."
  await smoothScroll(page, 200);
  await wait(2000);

  // Settings
  console.log('   Settings');
  await go(page, '/Settings', 2500);
  // "Les paramètres permettent de personnaliser l'expérience :
  //  notifications, thème, langue et préférences d'affichage."
  await smoothScroll(page, 250);

  await logout(page);

  /* ══════════════════════════════════════════════════════════════════════
     SCENE 3 : MANAGER — Projets, Kanban, Gantt, Finance  (3:00 – 7:00)
     "Passons maintenant au rôle Manager. Le Manager est responsable
      du pilotage opérationnel des projets et de l'équipe."
     ══════════════════════════════════════════════════════════════════════ */
  console.log('\n▶ Scene 3: Manager');
  await loginAs(page, MANAGER);

  // Manager Dashboard
  console.log('   Manager dashboard');
  // "Le tableau de bord Manager présente les KPIs clés : nombre de projets
  //  actifs, tâches en retard, charge de l'équipe et budget consommé."
  await wait(3000);
  await smoothScroll(page, 350);

  // Projects list
  console.log('   Projects list');
  await go(page, '/Projects', 3000);
  // "La liste des projets centralise tous les engagements de l'équipe.
  //  Chaque projet affiche son taux d'avancement, le budget alloué,
  //  la date cible et l'équipe assignée."
  await smoothScroll(page, 300);
  await wait(1500);

  // Click on first project to open project detail
  console.log('   Project detail');
  await page.evaluate(() => {
    const link = document.querySelector('a[href*="/Project/"], button[routerlink*="Project"]')
      || Array.from(document.querySelectorAll('tr, .project-card, .project-row'))
           .find(el => el.textContent.trim().length > 3);
    if (link) link.click();
  });
  await wait(3000);
  // "Voici la vue détaillée du projet. Nous voyons le backlog complet
  //  avec les tâches organisées par statut, les métriques d'avancement
  //  et les membres de l'équipe assignés."

  // Try to navigate to a known project
  await go(page, '/Project/4', 3000);
  // "Le tableau Kanban affiche les tâches en colonnes : À faire,
  //  En cours, Terminé et Bloqué. Le Manager peut réassigner les tâches
  //  par glisser-déposer et surveiller la progression en temps réel."
  await smoothScroll(page, 200);
  await wait(2000);

  // Click Kanban tab if available
  await page.evaluate(() => {
    const tab = Array.from(document.querySelectorAll('button, [role="tab"]'))
      .find(t => /kanban|board/i.test(t.textContent));
    if (tab) tab.click();
  });
  await wait(2500);
  // Show kanban
  await smoothScroll(page, 300);

  // Click on a task to show detail
  console.log('   Task detail');
  await page.evaluate(() => {
    const card = document.querySelector('.task-card, .kanban-card, [class*="task-item"], mat-card')
      || Array.from(document.querySelectorAll('div')).find(d => d.className && /task/i.test(d.className));
    if (card) card.click();
  });
  await wait(3000);
  // "La fiche tâche présente tous les détails : description, assignataire,
  //  deadline, priorité, sous-tâches et historique complet des modifications.
  //  Le système maintient un audit trail inviolable de chaque changement."
  await smoothScroll(page, 300);
  await page.keyboard.press('Escape');
  await wait(1000);

  // Gantt tab
  console.log('   Gantt view');
  await page.evaluate(() => {
    const tab = Array.from(document.querySelectorAll('button, [role="tab"]'))
      .find(t => /gantt/i.test(t.textContent));
    if (tab) tab.click();
  });
  await wait(3000);
  // "Le diagramme de Gantt offre une vue temporelle stratégique.
  //  Chaque barre représente une tâche avec ses dates de début et fin.
  //  Le filtre par mois facilite le pilotage du planning mensuel.
  //  L'export CSV permet de partager le planning avec les équipes externes."
  await smoothScroll(page, 150);
  await wait(2000);

  // Show export button area
  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button'))
      .find(b => /export/i.test(b.textContent));
    if (btn) btn.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  await wait(2000);

  // Financial Management
  console.log('   Financial management');
  await go(page, '/Financials', 3000);
  // "Le module de gestion financière centralise les taux journaliers (TJM)
  //  de chaque tâche. Le Manager sélectionne le projet et visualise
  //  le coût total, les tâches facturables et le taux de completion."

  // Select first project
  await page.evaluate(() => { document.querySelector('mat-select')?.click(); });
  await wait(800);
  await page.evaluate(() => {
    const opts = document.querySelectorAll('mat-option');
    if (opts.length > 0) opts[0].click();
  });
  await wait(3000);
  // "Ici nous voyons le détail financier : TJM par tâche, modèle de
  //  facturation (Time & Material / Forfait), coût calculé automatiquement
  //  et total budget consommé. L'export génère un rapport Excel pour la
  //  comptabilité."
  await smoothScroll(page, 350);
  await wait(2000);

  // Show export button
  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button'))
      .find(b => /export/i.test(b.textContent));
    if (btn) btn.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  await wait(2000);

  // Calendar
  console.log('   Calendar');
  await go(page, '/Calendar', 3000);
  // "Le calendrier d'équipe affiche toutes les activités du mois :
  //  tâches planifiées, absences et événements RH. C'est l'outil
  //  central pour éviter les conflits de planning."
  await smoothScroll(page, 200);
  await wait(2000);

  // Click export button
  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button'))
      .find(b => /export/i.test(b.textContent));
    if (btn) btn.click();
  });
  await wait(2500);
  // "Le panneau d'export permet de choisir le périmètre (utilisateur,
  //  équipe ou toute l'organisation), le format (CSV ou Excel)
  //  et la plage de dates souhaitée."
  await page.keyboard.press('Escape');
  await wait(1000);

  // Teams
  console.log('   Teams');
  await go(page, '/Teams', 2500);
  // "Le module Équipes permet de constituer et gérer les équipes projet :
  //  nomination du Team Leader, ajout des membres et suivi de la charge."
  await smoothScroll(page, 300);

  // Global Support
  console.log('   Global Support');
  await go(page, '/GlobalSupport', 2500);
  // "Le Helpdesk Global Support centralise les tickets des collaborateurs :
  //  demandes IT, certificats RH, questions administratives.
  //  Chaque ticket est routé automatiquement vers le bon interlocuteur."
  await smoothScroll(page, 250);

  await logout(page);

  /* ══════════════════════════════════════════════════════════════════════
     SCENE 4 : COLLABORATEUR (EMPLOYEE)  (7:00 – 9:30)
     "Découvrons maintenant l'expérience du Collaborateur VERMEG.
      Le collaborateur accède à ses tâches, gère ses congés et
      participe aux évaluations de performance."
     ══════════════════════════════════════════════════════════════════════ */
  console.log('\n▶ Scene 4: Employee (Collaborateur)');
  await loginAs(page, EMPLOYEE);

  // Employee Dashboard
  console.log('   Employee dashboard');
  // "Le tableau de bord employé présente un résumé personnalisé :
  //  mes tâches actives, mon solde de congés, le statut de mon
  //  évaluation et les dernières notifications."
  await wait(3000);
  await smoothScroll(page, 300);

  // My Tasks
  console.log('   My tasks');
  await go(page, '/Project/4', 3000);
  // "L'employé voit ses tâches assignées en vue Kanban. Il peut
  //  déplacer ses tâches de 'À faire' vers 'En cours' puis 'Terminé'
  //  pour signaler sa progression à son manager en temps réel."
  await smoothScroll(page, 200);

  // Leave Management — My Leaves
  console.log('   Leave management');
  await go(page, '/Leave', 3000);
  // "Le module Congés permet à l'employé de consulter son solde de
  //  congés par type (annuel, maladie, RTT), soumettre une nouvelle
  //  demande et suivre son statut."
  await smoothScroll(page, 200);
  await wait(1500);

  // Click "New Request" button
  console.log('   Submit leave request');
  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button'))
      .find(b => /new|nouvelle|request|demande|ajouter|add/i.test(b.textContent));
    if (btn) btn.click();
  });
  await wait(2500);
  // "Pour soumettre une demande, l'employé sélectionne le type de congé,
  //  la date de début, la date de fin (avec option demi-journée),
  //  et ajoute un motif. La demande est envoyée au manager N+1
  //  pour approbation avec notification automatique."

  // Fill in leave request form if open
  const leaveFormOpen = await page.evaluate(() => {
    return !!document.querySelector('mat-dialog-container, .modal, [class*="dialog"]');
  });
  if (leaveFormOpen) {
    // Select leave type
    await page.evaluate(() => {
      const sel = document.querySelector('mat-select, select');
      if (sel) sel.click();
    });
    await wait(800);
    await page.evaluate(() => {
      const opt = document.querySelectorAll('mat-option, option');
      if (opt.length > 0) opt[0].click();
    });
    await wait(800);
    await wait(2000); // Show form
    await page.keyboard.press('Escape');
    await wait(1000);
  }

  // Leave calendar view
  await page.evaluate(() => {
    const tab = Array.from(document.querySelectorAll('[role="tab"], button'))
      .find(t => /calendar|calendrier/i.test(t.textContent));
    if (tab) tab.click();
  });
  await wait(2500);
  // "Le calendrier des congés affiche visuellement les absences de
  //  l'équipe, permettant à chacun de planifier ses demandes
  //  sans créer de conflits."

  // Risk Analysis tab
  await page.evaluate(() => {
    const tab = Array.from(document.querySelectorAll('[role="tab"], button'))
      .find(t => /risk|risque|analys/i.test(t.textContent));
    if (tab) tab.click();
  });
  await wait(2500);
  // "L'analyse de risque IA identifie automatiquement les périodes
  //  à risque et les conflits d'absence potentiels, aidant le RH
  //  à prendre des décisions éclairées."

  // Performance
  console.log('   Performance');
  await go(page, '/Performance', 3000);
  // "Le module Performance permet à l'employé de consulter sa campagne
  //  d'évaluation active, définir ses objectifs SMART et auto-évaluer
  //  sa progression sur chaque critère."
  await smoothScroll(page, 300);
  await wait(1500);

  // Click My Performance tab
  await page.evaluate(() => {
    const tab = Array.from(document.querySelectorAll('[role="tab"], button'))
      .find(t => /my.*perf|mon.*perf|objectif|smart/i.test(t.textContent));
    if (tab) tab.click();
  });
  await wait(2500);
  // "Chaque objectif SMART a une pondération. La somme doit atteindre 100%.
  //  L'employé saisit son auto-score et soumet la fiche à son manager
  //  pour validation N+1."
  await smoothScroll(page, 300);

  // AI Chat
  console.log('   AI Chat');
  await go(page, '/AI', 3500);
  // "SIMEG intègre un assistant IA contextuel basé sur Llama 3.
  //  Il comprend le langage naturel et répond aux questions métier :
  //  solde de congés, tâches en retard, planning, objectifs SMART."
  await wait(2000);

  // Interact with AI chat
  const aiInteracted = await page.evaluate(() => {
    const el = document.querySelector('app-ai-chat');
    if (!el || !window.ng) return false;
    const comp = window.ng.getComponent(el);
    if (!comp) return false;
    // Open chat
    try { comp.toggleChat?.(); } catch(_) {}
    return true;
  });
  await wait(1500);

  // Click chat toggle/open button
  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button'))
      .find(b => /chat|assistant|ia|ai/i.test(b.textContent + ' ' + b.className));
    if (btn) btn.click();
  });
  await wait(1500);

  // Type a question in the chat
  const chatQuestion = 'Quel est mon solde de congés annuels ?';
  await page.evaluate((q) => {
    const el = document.querySelector('app-ai-chat');
    if (!el || !window.ng) return;
    const comp = window.ng.getComponent(el);
    if (!comp) return;
    if (typeof comp.userInput !== 'undefined') {
      comp.userInput = q;
      if (typeof comp.sendMessage === 'function') {
        window.ng.applyChanges(comp);
        setTimeout(() => comp.sendMessage(), 300);
      }
    }
  }, chatQuestion);
  await wait(1000);

  // Also try typing in input field directly
  const chatInput = await page.$('input[placeholder*="message"], textarea[placeholder*="message"], input[class*="chat"], textarea[class*="chat"]');
  if (chatInput) {
    await chatInput.click({ clickCount: 3 });
    await chatInput.type(chatQuestion, { delay: 50 });
    await wait(500);
    await chatInput.press('Enter');
  }
  await wait(5000); // Wait for AI response
  // "L'assistant SIMEG répond instantanément avec les données réelles
  //  de la base de données : solde actuel, historique des demandes et
  //  recommandations personnalisées."
  await smoothScroll(page, 200);
  await wait(2000);

  await logout(page);

  /* ══════════════════════════════════════════════════════════════════════
     SCENE 5 : ADMIN — Statistiques, Messenger, Notifications  (9:30 – 11:45)
     "Revenons à l'Administrateur pour explorer les fonctionnalités
      avancées : analytics décisionnel, messagerie et notifications."
     ══════════════════════════════════════════════════════════════════════ */
  console.log('\n▶ Scene 5: Admin — Analytics & Communication');
  await loginAs(page, ADMIN);

  // Statistics / Power BI
  console.log('   Statistics / Power BI');
  await go(page, '/Statistics', 3500);
  // "Le cockpit décisionnel Power BI est intégré nativement dans SIMEG
  //  via iFrame DirectQuery. Les tableaux de bord affichent en temps réel
  //  les KPIs projets, RH et financiers sans extraction de données."
  await smoothScroll(page, 300);
  await wait(2500);
  await smoothScroll(page, -300);

  // Messenger
  console.log('   Messenger');
  await go(page, '/Messenger', 3000);
  // "SIMEG Messenger est une messagerie interne instantanée avec
  //  persistance des conversations, statut de présence en temps réel
  //  et double coche bleue pour confirmer la lecture des messages.
  //  Toutes les communications restent au sein de SIMEG, sécurisées
  //  et consultables depuis n'importe quel appareil."
  await wait(2000);

  // Click on first conversation if available
  await page.evaluate(() => {
    const conv = document.querySelector('[class*="conversation"], [class*="contact"], .user-item, li');
    if (conv) conv.click();
  });
  await wait(2000);
  // Type a message
  const msgInput = await page.$('input[placeholder*="message"], textarea[placeholder*="message"], input[class*="input"]');
  if (msgInput) {
    await msgInput.click();
    await msgInput.type('Bonjour équipe, le rapport Q2 est prêt pour révision !', { delay: 40 });
    await wait(1500);
    // Show the typed message before sending
    await wait(1000);
    await msgInput.press('Enter');
    await wait(2000);
  }
  await smoothScroll(page, 200);

  // Notifications
  console.log('   Notifications');
  // Click notifications bell icon
  await page.evaluate(() => {
    const bell = document.querySelector('[class*="notif"] button, button[class*="bell"], mat-icon-button')
      || Array.from(document.querySelectorAll('button, a'))
           .find(el => el.innerHTML && /notification|bell|alarm/i.test(el.innerHTML));
    if (bell) bell.click();
  });
  await wait(2500);
  // "Le centre de notifications centralise tous les événements métiers :
  //  congé approuvé, tâche assignée, message reçu, campagne démarrée.
  //  Le badge rouge indique le nombre de notifications non lues.
  //  Un clic navigue directement vers l'entité concernée."
  await smoothScroll(page, 300);
  await wait(2000);

  // Navigate to Notifications page if exists
  await go(page, '/Notifications', 2500);
  await smoothScroll(page, 300);
  await wait(2000);

  // Support / Global Support
  console.log('   Support');
  await go(page, '/GlobalSupport', 3000);
  // "Le Global Support unifie la gestion des tickets d'assistance.
  //  L'employé soumet un ticket catégorisé, le manager le traite
  //  et l'employé reçoit une notification dès la résolution."
  await smoothScroll(page, 300);
  await wait(2000);

  // Show Admin view of support
  await page.evaluate(() => {
    const tab = Array.from(document.querySelectorAll('[role="tab"], button'))
      .find(t => /admin|all|toutes/i.test(t.textContent));
    if (tab) tab.click();
  });
  await wait(2500);
  await smoothScroll(page, 200);

  /* ══════════════════════════════════════════════════════════════════════
     SCENE 6 : FINAL — Dashboard Overview  (11:45 – 12:00)
     "SIMEG Platform — votre centre de commande intelligent.
      Une plateforme unifiée qui connecte toutes les dimensions
      de la gestion d'entreprise : opérationnel, humain, financier
      et stratégique. Développée dans le cadre du PFE ESPRIT × VERMEG."
     ══════════════════════════════════════════════════════════════════════ */
  console.log('\n▶ Scene 6: Outro');
  await go(page, '/home', 3000);
  await smoothScroll(page, 300);
  await wait(3000);

  // ── STOP RECORDING ─────────────────────────────────────────────────────
  await recorder.stop();
  console.log('\n✅ Recording saved: ' + OUT);

  await browser.close();
  console.log('🎬 Demo video complete!');
  console.log('');
  console.log('📋 NARRATION GUIDE:');
  console.log('   Open simeg_demo.webm and record your voiceover using the');
  console.log('   scene descriptions in the comments at the top of this file.');
  console.log('   Suggested tool: OBS Studio or Clipchamp (Windows built-in).');
})();
