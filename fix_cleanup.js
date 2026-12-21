/**
 * fix_cleanup.js — AI chat input + Task/12 + final polishing
 */
const puppeteer = require('puppeteer');
const path = require('path');
const SHOTS = path.join(__dirname, 'screenshots');
const BASE = 'http://localhost:4200';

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
  // Use domcontentloaded to avoid hanging on persistent WS connections
  await page.goto(BASE + url, { waitUntil: 'domcontentloaded', timeout: 20000 });
  await wait(extraWait);
}

(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900']
  });

  // ─── [A] AI Chat — open floating widget, type, get response ──────────────
  console.log('\n[A] AI Chat floating widget');
  {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: 1440, height: 900 });
    p.on('dialog', async d => { try { await d.accept(); } catch(e){} });
    await login(p, ADMIN.email, ADMIN.pass);

    await go(p, '/home', 3000);

    // Click the smart_toy (chat-toggle-btn) to open the AI chat
    await p.evaluate(() => {
      const btn = document.querySelector('button.chat-toggle-btn');
      if (btn) btn.click();
    });
    await wait(2000);
    await shot(p, 'ai_chat_open.png', 300);

    // Type in the chat input
    const chatInput = await p.$('input.chat-input, .chat-input input, [class*="chat-input"]');
    if (chatInput) {
      await chatInput.click();
      await chatInput.type('Quels projets ont des tâches en retard ce mois-ci?', { delay: 30 });
      await shot(p, 'ai_chat_typing.png', 300);
      await chatInput.press('Enter');
      await wait(10000); // Wait for AI response
      await shot(p, 'ai_chat_response.png');
    } else {
      // Fallback: find any input that's not email/password
      const inputs = await p.$$('input:not([type="email"]):not([type="password"]):not([type="hidden"])');
      if (inputs.length > 0) {
        await inputs[0].click();
        await inputs[0].type('Quels projets ont des tâches en retard?', { delay: 30 });
        await wait(500);
        await inputs[0].press('Enter');
        await wait(10000);
        await shot(p, 'ai_chat_response.png');
      } else {
        console.log('  No chat input found');
        await shot(p, 'ai_chat_response.png', 0);
      }
    }

    // Screenshot of full AI chat with message history
    await shot(p, 'simeg_ai_chat.png', 500);

    await ctx.close();
  }

  // ─── [B] Task detail — /Tasks/4 and /Tasks/12 using domcontentloaded ──────
  console.log('\n[B] Task detail screenshots');
  {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: 1440, height: 900 });
    p.on('dialog', async d => { try { await d.accept(); } catch(e){} });
    await login(p, ILABIDI.email, ILABIDI.pass);

    // Task 4 (first board card from P4, Dec 24 due date)
    await go(p, '/Tasks/4', 4000);
    console.log('  Task 4 URL:', p.url());
    const t4 = await p.evaluate(() => {
      const headings = Array.from(document.querySelectorAll('h1,h2,h3,[class*="task-title"]')).map(e => e.textContent.trim());
      return headings;
    });
    console.log('  Task 4 headings:', t4);
    await shot(p, 'task_detail.png');

    // Task 12 (Management — ilabidi's task with subtasks)
    await go(p, '/Tasks/12', 4000);
    console.log('  Task 12 URL:', p.url());
    const t12 = await p.evaluate(() => {
      const headings = Array.from(document.querySelectorAll('h1,h2,h3,[class*="task-title"]')).map(e => e.textContent.trim());
      const subtasks = document.querySelectorAll('[class*="subtask"], [class*="sub-task"], [class*="checklist-item"]');
      return { headings, subtaskCount: subtasks.length };
    });
    console.log('  Task 12 info:', t12);
    await shot(p, 'task_detail_subtasks.png');

    await ctx.close();
  }

  // ─── [C] Notifications — use existing page and take nav screenshot ─────────
  console.log('\n[C] Notifications — existing + nav badge');
  {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: 1440, height: 900 });
    p.on('dialog', async d => { try { await d.accept(); } catch(e){} });
    await login(p, ADMIN.email, ADMIN.pass);

    await go(p, '/home', 3000);

    // Inspect ALL buttons on the page
    const allBtns = await p.evaluate(() => {
      return Array.from(document.querySelectorAll('button')).map(b => ({
        text: b.textContent.trim().substring(0, 50),
        cls: b.className.substring(0, 80),
        html: b.innerHTML.substring(0, 120),
        visible: b.offsetParent !== null
      })).filter(b => b.text || b.html.includes('quiz'));
    });
    console.log('  All buttons visible:', JSON.stringify(allBtns.filter(b => b.visible).slice(0, 20)));

    // The quiz button is for notifications in this SIMEG app
    // Try clicking it regardless of position
    const quizClicked = await p.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      // First try: button with quiz AND some badge/count HTML
      const quizBadge = btns.find(b => b.innerHTML.includes('quiz') &&
        (b.innerHTML.includes('badge') || b.innerHTML.includes('mat-badge') || b.innerHTML.includes('150')));
      if (quizBadge) { quizBadge.click(); return 'quiz+badge: ' + quizBadge.textContent.trim().substring(0,30); }
      // Second: any visible button with quiz icon text
      const quizVisible = btns.find(b => b.textContent.trim() === 'quiz' && b.offsetParent !== null);
      if (quizVisible) { quizVisible.click(); return 'quiz-visible'; }
      // Third: mat-menu-trigger that's for notifications
      const notifTrigger = btns.find(b =>
        b.className.includes('mat-mdc-menu-trigger') &&
        (b.innerHTML.includes('quiz') || b.innerHTML.includes('notification'))
      );
      if (notifTrigger) { notifTrigger.click(); return 'notif-trigger: ' + notifTrigger.innerHTML.substring(0, 50); }
      // Fourth: icon-btn class buttons (small icon buttons in navbar)
      const iconBtns = btns.filter(b => b.className.includes('icon-btn') || b.className.includes('nav-tool'));
      if (iconBtns[0]) { iconBtns[0].click(); return 'icon-btn[0]: ' + iconBtns[0].textContent.trim(); }
      return null;
    });
    console.log('  Quiz click:', quizClicked);
    await wait(3000);

    // Check if a dropdown panel appeared
    const panel = await p.evaluate(() => {
      const overlay = document.querySelector('.cdk-overlay-container .cdk-overlay-pane, mat-menu, [class*="notification-dropdown"], [class*="notif-panel"]');
      return overlay ? { found: true, cls: overlay.className, text: overlay.textContent.trim().substring(0, 200) } : { found: false };
    });
    console.log('  Panel:', panel);
    await shot(p, 'notifications_panel.png', 300);

    // Also go to /Notifications page
    await go(p, '/Notifications', 3000);
    await shot(p, 'notifications_page.png', 500);

    await ctx.close();
  }

  // ─── [D] Leave risk analysis screenshot — show pending card with AI button ──
  console.log('\n[D] Leave pending with AI button visible');
  {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: 1440, height: 900 });
    p.on('dialog', async d => { try { await d.accept(); } catch(e){} });
    await login(p, ADMIN.email, ADMIN.pass);

    await go(p, '/Leave', 3000);
    await p.evaluate(() => {
      const all = Array.from(document.querySelectorAll('button, [role="tab"]'));
      const t = all.find(el => /pending|approbation/i.test(el.textContent));
      if (t) t.click();
    });
    await wait(3000);

    // Scroll to show the pending card
    await p.evaluate(() => window.scrollTo(0, 0));
    await wait(500);
    await shot(p, 'leave_pending_with_ai_btn.png');

    // Click Analyze and wait + screenshot showing loading state
    await p.evaluate(() => {
      const b = Array.from(document.querySelectorAll('button'))
        .find(b => /psychology|analyz|risk.*ai/i.test(b.innerHTML + b.textContent));
      if (b) b.click();
    });
    await wait(2000);
    await shot(p, 'leave_risk_analyzing.png');  // shows "Analyzing..." loading state

    // Wait longer, then screenshot (hopefully shows result OR graceful timeout)
    await wait(15000);
    await shot(p, 'leave_risk_analysis.png');

    await ctx.close();
  }

  // ─── [E] Gantt — export CSV button ────────────────────────────────────────
  console.log('\n[E] Gantt export CSV button');
  {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: 1920, height: 1080 });
    p.on('dialog', async d => { try { await d.accept(); } catch(e){} });
    await login(p, ILABIDI.email, ILABIDI.pass);

    // Block downloads
    const client = await p.target().createCDPSession();
    await client.send('Page.setDownloadBehavior', { behavior: 'deny' }).catch(() => {});

    await go(p, '/Project/4', 5000);
    await p.evaluate(() => {
      const all = Array.from(document.querySelectorAll('button, [role="tab"]'));
      const g = all.find(el => /\bgantt\b/i.test(el.textContent));
      if (g) g.click();
    });
    await wait(3000);

    // Set December
    await p.evaluate(() => {
      const sel = document.querySelector('select.filter-select');
      if (sel) {
        sel.value = '11';
        sel.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await wait(3000);

    // Highlight the Export Gantt CSV button
    await p.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const b = btns.find(b => /export gantt|csv/i.test(b.textContent));
      if (b) {
        b.style.cssText += 'outline:3px solid red !important;outline-offset:4px;';
        b.scrollIntoView({ block: 'center' });
      }
    });
    await shot(p, 'gantt_export_csv.png');

    // Take clean Gantt screenshot (no highlight)
    await p.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const b = btns.find(b => /export gantt|csv/i.test(b.textContent));
      if (b) b.style.cssText = b.style.cssText.replace(/outline[^;]*;/g, '');
    });
    await shot(p, 'gantt_view.png', 500);
    await shot(p, 'gantt_december.png', 200);

    await ctx.close();
  }

  await browser.close();
  console.log('\n✅ Cleanup done!');
})();
