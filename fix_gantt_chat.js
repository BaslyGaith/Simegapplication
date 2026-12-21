/**
 * fix_gantt_chat.js — Fix Gantt month (Dec=11) + AI Chat input + Leave risk modal
 */
const puppeteer = require('puppeteer');
const path = require('path');
const SHOTS = path.join(__dirname, 'screenshots');
const BASE = 'http://localhost:4200';
const API  = 'http://localhost:8082';

const ADMIN   = { email: 'vermeghelp@gmail.com', pass: 'vermeghelp@26' };
const MANAGER = { email: 'kmazhoudi@vermeg.com',  pass: 'Simeg@2025!' };
const ILABIDI = { email: 'ilabidi@vermeg.com',    pass: 'Simeg@2025!' };

const wait = ms => new Promise(r => setTimeout(r, ms));

async function login(page, email, pass) {
  await page.goto(BASE + '/login', { waitUntil: 'networkidle2', timeout: 20000 });
  await page.waitForSelector('input[type="email"]', { timeout: 10000 });
  await page.click('input[type="email"]', { clickCount: 3 });
  await page.type('input[type="email"]', email, { delay: 25 });
  await page.click('input[type="password"]', { clickCount: 3 });
  await page.type('input[type="password"]', pass, { delay: 25 });
  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button'))
      .find(b => b.type === 'submit' || /sign in|connexion/i.test(b.textContent.trim()));
    if (btn) btn.click();
  });
  await wait(5000);
  console.log('  Logged in:', email, '→', page.url());
}

async function shot(page, filename, extraWait = 1500) {
  await wait(extraWait);
  await page.screenshot({ path: path.join(SHOTS, filename), fullPage: false });
  console.log('  ✓', filename);
}

async function go(page, url, extraWait = 3000) {
  await page.goto(BASE + url, { waitUntil: 'networkidle2', timeout: 20000 });
  await wait(extraWait);
}

(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1920,1080']
  });

  // ─── [A] Gantt with December (value=11) ────────────────────────────────────
  console.log('\n[A] Gantt December fix (ilabidi → P4)');
  {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: 1920, height: 1080 });
    p.on('dialog', async d => { try { await d.accept(); } catch(e){} });
    await login(p, ILABIDI.email, ILABIDI.pass);

    await go(p, '/Project/4', 5000);

    // Click Gantt tab
    await p.evaluate(() => {
      const all = Array.from(document.querySelectorAll('button, [role="tab"]'));
      const g = all.find(el => /\bgantt\b/i.test(el.textContent));
      if (g) g.click();
    });
    await wait(4000);

    // Read filter-select options text properly (the textContent might be blank initially)
    const selectInfo = await p.evaluate(() => {
      const sel = document.querySelector('select.filter-select');
      if (!sel) return null;
      return {
        currentVal: sel.value,
        opts: Array.from(sel.options).map(o => ({ value: o.value, text: o.textContent.trim(), label: o.label }))
      };
    });
    console.log('  filter-select:', JSON.stringify(selectInfo));

    // Set December (month index = 11 in JS, but the value is the string "11")
    const setResult = await p.evaluate(() => {
      const sel = document.querySelector('select.filter-select');
      if (!sel) return 'no filter-select';
      const opts = Array.from(sel.options);
      // Log all option values
      const info = opts.map(o => `${o.value}→${o.textContent.trim()}`).join(' | ');

      // Try value "11" = December (0-indexed JS month)
      const decOpt = opts.find(o => o.value === '11');
      if (decOpt) {
        sel.value = '11';
        sel.dispatchEvent(new Event('change', { bubbles: true }));
        sel.dispatchEvent(new Event('input', { bubbles: true }));
        // Also trigger Angular NgModel
        const nativeInputValueSetter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set;
        nativeInputValueSetter.call(sel, '11');
        sel.dispatchEvent(new Event('change', { bubbles: true }));
        return 'set December (value=11) | all: ' + info;
      }
      return 'no value=11 | all: ' + info;
    });
    console.log('  Month set:', setResult.substring(0, 120));
    await wait(3000);

    // Screenshot Gantt
    const ganttContent = await p.evaluate(() => {
      const rows = document.querySelectorAll('.gantt-task-row');
      const header = document.querySelector('.gantt-month-header');
      const bars = document.querySelectorAll('[class*="gantt-bar"], [class*="task-bar"]');
      return {
        rowCount: rows.length,
        headerText: header ? header.textContent.trim().substring(0, 100) : 'none',
        barCount: bars.length
      };
    });
    console.log('  Gantt content:', ganttContent);
    await shot(p, 'gantt_view.png', 500);
    await shot(p, 'gantt_december.png', 200);

    // Also scroll to see all tasks in Gantt
    await p.evaluate(() => {
      const sidebar = document.querySelector('.gantt-sidebar-content, .gantt-sidebar');
      if (sidebar) sidebar.scrollTop = 0;
      const timeline = document.querySelector('.gantt-timeline-container, .gantt-timeline-grid');
      if (timeline) timeline.scrollLeft = 0;
    });
    await wait(1000);
    await shot(p, 'gantt_december_scrolled.png', 300);

    await ctx.close();
  }

  // ─── [B] AI Chat — inspect the Chatbot component ──────────────────────────
  console.log('\n[B] SIMEG AI Chat / Chatbot');
  {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: 1440, height: 900 });
    p.on('dialog', async d => { try { await d.accept(); } catch(e){} });
    await login(p, MANAGER.email, MANAGER.pass);

    await go(p, '/Chatbot', 4000);
    console.log('  Chatbot URL:', p.url());

    // Inspect the chatbot page structure
    const chatInfo = await p.evaluate(() => {
      const inputs = Array.from(document.querySelectorAll('input, textarea'));
      const btns = Array.from(document.querySelectorAll('button')).map(b => b.textContent.trim()).filter(t=>t);
      const chatAreas = Array.from(document.querySelectorAll('[class*="chat"], [class*="message"], [class*="bot"], [class*="assistant"]'));
      return {
        inputs: inputs.map(i => ({ type: i.type, name: i.name, id: i.id, placeholder: i.placeholder, class: i.className.substring(0,60) })),
        btns: btns.slice(0, 15),
        chatClasses: chatAreas.map(e => e.tagName + ':' + e.className.substring(0, 60)).slice(0, 10),
        bodyText: document.body.textContent.substring(0, 400)
      };
    });
    console.log('  Chat info:', JSON.stringify(chatInfo, null, 2));
    await shot(p, 'ai_chat_page.png', 500);

    // Try clicking the smart_toy button (it might toggle the built-in chat widget)
    await p.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const chatBtn = btns.find(b => b.innerHTML.includes('smart_toy') || b.textContent.trim() === 'smart_toy');
      if (chatBtn) chatBtn.click();
    });
    await wait(2000);

    // Check if a chat panel opened
    const chatPanelInfo = await p.evaluate(() => {
      const panels = document.querySelectorAll('[class*="chat-panel"], [class*="chatbot"], [class*="chat-box"], [class*="ai-chat"]');
      const textareas = document.querySelectorAll('textarea');
      return {
        panels: Array.from(panels).map(e => e.tagName + ':' + e.className.substring(0, 60)),
        textareas: Array.from(textareas).map(t => ({ ph: t.placeholder, class: t.className.substring(0,40) }))
      };
    });
    console.log('  After toggle:', chatPanelInfo);
    await shot(p, 'ai_chat_open.png', 500);

    // Type in whatever input exists now
    const inputEl = await p.$('textarea');
    if (inputEl) {
      await inputEl.click();
      await inputEl.type('Liste les projets avec des tâches non terminées', { delay: 30 });
      await wait(500);
      await inputEl.press('Enter');
      await wait(8000);
      await shot(p, 'ai_chat_response.png');
    } else {
      // Try the /SIMEG-AI or /ai routes
      for (const route of ['/SIMEG-AI', '/AI-Chat', '/SimegAI', '/intelligence']) {
        await go(p, route, 3000).catch(() => {});
        if (!p.url().includes('/login') && !p.url().match(/\/(home|Dashboard)$/i)) {
          console.log('  Found AI at:', route);
          await shot(p, 'ai_chat_response.png', 500);
          break;
        }
      }
    }

    await ctx.close();
  }

  // ─── [C] Leave Risk Analysis — wait longer for AI response ────────────────
  console.log('\n[C] Leave risk analysis — admin, wait for AI result');
  {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: 1440, height: 900 });
    p.on('dialog', async d => { try { await d.accept(); } catch(e){} });
    await login(p, ADMIN.email, ADMIN.pass);

    await go(p, '/Leave', 3000);

    // Click Pending Approvals
    await p.evaluate(() => {
      const all = Array.from(document.querySelectorAll('button, [role="tab"]'));
      const t = all.find(el => /pending|approbation/i.test(el.textContent));
      if (t) t.click();
    });
    await wait(2500);
    await shot(p, 'leave_pending_admin.png', 300);

    // Click Analyze Risk with AI
    const clicked = await p.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const b = btns.find(b => /analyz|risk.*ai|ai.*risk|psycholog/i.test(b.innerHTML + b.textContent));
      if (b) { b.click(); return b.textContent.trim(); }
      return null;
    });
    console.log('  Clicked:', clicked);

    // Wait longer for AI response (up to 15 seconds)
    await wait(3000);

    // Check if a dialog/modal appeared
    for (let i = 0; i < 4; i++) {
      const modalVisible = await p.evaluate(() => {
        const m = document.querySelector('mat-dialog-container, .cdk-overlay-pane, [class*="risk-modal"], [class*="analysis-result"]');
        if (m) {
          const text = m.textContent.trim().substring(0, 200);
          return { found: true, text };
        }
        // Check for expanded inline panel
        const panels = document.querySelectorAll('[class*="risk-panel"], [class*="analysis-panel"], [class*="ai-result"]');
        if (panels.length > 0) return { found: true, text: panels[0].textContent.trim().substring(0, 200) };
        return { found: false, text: '' };
      });
      console.log(`  Modal check ${i}:`, modalVisible);
      if (modalVisible.found && modalVisible.text.length > 20) break;
      await wait(3000);
    }

    await shot(p, 'leave_risk_analysis.png', 500);
    await shot(p, 'leave_risk_analysis_ai.png', 200);

    // Also try scrolling down on the leave card to see inline AI result
    await p.evaluate(() => window.scrollTo(0, 400));
    await wait(1000);
    await shot(p, 'leave_risk_inline.png', 300);

    await ctx.close();
  }

  // ─── [D] Notifications — click the bell icon in navbar ────────────────────
  console.log('\n[D] Notifications bell');
  {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: 1440, height: 900 });
    p.on('dialog', async d => { try { await d.accept(); } catch(e){} });
    await login(p, MANAGER.email, MANAGER.pass);

    await go(p, '/Dashboard', 3000);

    // Inspect navbar for notification bell
    const navInfo = await p.evaluate(() => {
      const navBtns = Array.from(document.querySelectorAll('nav button, .navbar button, .header button, app-navbar button, .topbar button'));
      const allBtns = Array.from(document.querySelectorAll('button'));
      return {
        navBtns: navBtns.map(b => ({ text: b.textContent.trim().substring(0,40), cls: b.className.substring(0,60), html: b.innerHTML.substring(0,80) })),
        quizBtn: allBtns.find(b => b.textContent.includes('quiz')) ? 'found quiz' : 'no quiz',
        notification150: allBtns.find(b => b.textContent.includes('150')) ? 'has badge' : 'no badge'
      };
    });
    console.log('  Nav info:', JSON.stringify(navInfo, null, 2).substring(0, 500));

    // Click the quiz (notification) button
    const bellClick = await p.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      // Find button with badge showing notification count
      const withBadge = btns.find(b => /quiz|notifications/.test(b.innerHTML) && b.innerHTML.includes('badge'));
      if (withBadge) { withBadge.click(); return 'badge btn'; }
      // Click button containing "quiz" icon (SIMEG uses quiz icon for notifications)
      const quizBtn = btns.find(b => b.innerHTML.includes('>quiz<') || b.textContent.trim() === 'quiz');
      if (quizBtn) { quizBtn.click(); return 'quiz icon'; }
      // Find by position in nav
      const navArea = document.querySelector('.navbar-actions, .nav-actions, .header-actions, .topbar-actions');
      if (navArea) {
        const firstBtn = navArea.querySelector('button');
        if (firstBtn) { firstBtn.click(); return 'nav first btn: ' + firstBtn.textContent.trim(); }
      }
      return null;
    });
    console.log('  Bell click:', bellClick);
    await wait(2500);
    await shot(p, 'notifications_panel.png');

    await ctx.close();
  }

  // ─── [E] Task detail with subtasks — look for T12 Management ─────────────
  console.log('\n[E] Task detail with subtasks — P4');
  {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: 1440, height: 900 });
    p.on('dialog', async d => { try { await d.accept(); } catch(e){} });
    await login(p, ILABIDI.email, ILABIDI.pass);

    await go(p, '/Project/4', 5000);

    // Board tab
    await p.evaluate(() => {
      const all = Array.from(document.querySelectorAll('button, [role="tab"]'));
      const b = all.find(el => /\bboard\b/i.test(el.textContent));
      if (b) b.click();
    });
    await wait(3000);

    // List all tasks
    const allCards = await p.evaluate(() => {
      const cards = Array.from(document.querySelectorAll('.task-card-modern, .task-card, .kanban-card'));
      return cards.map((c, i) => ({ i, text: c.textContent.trim().replace(/\s+/g,' ').substring(0, 100) }));
    });
    console.log('  All cards:', allCards);

    // Click each card, look for subtask content
    for (let i = 0; i < Math.min(allCards.length, 8); i++) {
      await p.evaluate((idx) => {
        const cards = Array.from(document.querySelectorAll('.task-card-modern, .task-card, .kanban-card'));
        if (cards[idx]) cards[idx].click();
      }, i);
      await wait(3000);

      const details = await p.evaluate(() => {
        // Check for subtasks or checklist in open modal/panel
        const modal = document.querySelector('mat-dialog-container, [class*="task-detail"], [class*="task-modal"], .modal-dialog, [class*="side-panel"]');
        if (!modal) return { open: false };
        const subtasks = modal.querySelectorAll('[class*="subtask"], [class*="sub-task"], [class*="checklist"], [class*="child"]');
        const title = modal.querySelector('h1, h2, h3, [class*="task-title"]');
        return {
          open: true,
          title: title ? title.textContent.trim().substring(0, 80) : '',
          subtaskCount: subtasks.length,
          modalText: modal.textContent.trim().substring(0, 300).replace(/\s+/g,' ')
        };
      });
      console.log(`  Card ${i}:`, details);

      if (details.open && i === 0) {
        await shot(p, 'task_detail.png', 300);
      }
      if (details.open && (details.subtaskCount > 0 || details.modalText.toLowerCase().includes('subtask') || details.modalText.toLowerCase().includes('sub-task'))) {
        await shot(p, 'task_detail_subtasks.png', 300);
        console.log('  Found subtasks at card', i);
        await p.keyboard.press('Escape');
        break;
      }
      await p.keyboard.press('Escape');
      await wait(1000);
    }

    await ctx.close();
  }

  await browser.close();
  console.log('\n✅ Fix shots done!');
})();
