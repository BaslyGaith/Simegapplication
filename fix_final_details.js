/**
 * fix_final_details.js — Fix: task detail (side panel), notifications quiz btn,
 * AI chat /SIMEG-AI, leave risk inline, Chatbot session issue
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
  await page.goto(BASE + url, { waitUntil: 'networkidle2', timeout: 20000 });
  await wait(extraWait);
}

(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900']
  });

  // ─── [A] Task detail — check URL change after click ───────────────────────
  console.log('\n[A] Task detail — route navigation check');
  {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: 1440, height: 900 });
    p.on('dialog', async d => { try { await d.accept(); } catch(e){} });
    await login(p, ILABIDI.email, ILABIDI.pass);

    await go(p, '/Project/4', 5000);

    // Click Board tab
    await p.evaluate(() => {
      const all = Array.from(document.querySelectorAll('button, [role="tab"]'));
      const b = all.find(el => /\bboard\b/i.test(el.textContent));
      if (b) b.click();
    });
    await wait(3000);

    // Click first task card and immediately check URL
    await p.evaluate(() => {
      const cards = Array.from(document.querySelectorAll('.task-card-modern, .task-card, .kanban-card'));
      if (cards[0]) cards[0].click();
    });
    await wait(2000);
    console.log('  After click URL:', p.url());

    // Check all DOM changes
    const domAfterClick = await p.evaluate(() => {
      const url = location.href;
      const modal = document.querySelector('mat-dialog-container, [class*="task-detail"], [class*="side-panel"], [class*="drawer"], [class*="overlay"]');
      const newEls = document.querySelectorAll('[class*="task-view"], [class*="task-page"], [class*="detail-view"]');
      // Check if URL changed to /Task/...
      const allVisible = Array.from(document.querySelectorAll('h1, h2, h3, [class*="task-title"]'))
        .map(e => e.textContent.trim()).filter(t => t && t.length < 100);
      return {
        url, hasModal: !!modal,
        modalClass: modal ? modal.className.substring(0, 60) : null,
        newElsCount: newEls.length,
        headings: allVisible.slice(0, 10)
      };
    });
    console.log('  DOM after click:', JSON.stringify(domAfterClick, null, 2));
    await shot(p, 'task_detail_debug.png', 300);

    // If URL changed to task route, take screenshot
    if (p.url().includes('/Task') || p.url().includes('/task')) {
      console.log('  Task route opened:', p.url());
      await shot(p, 'task_detail.png', 500);
    }

    // Try clicking on task name text link if exists
    await p.keyboard.press('Escape');
    await wait(1000);
    await go(p, '/Project/4', 5000);
    await p.evaluate(() => {
      const all = Array.from(document.querySelectorAll('button, [role="tab"]'));
      const b = all.find(el => /\bboard\b/i.test(el.textContent));
      if (b) b.click();
    });
    await wait(3000);

    // Try double-click
    const card = await p.$('.task-card-modern, .task-card, .kanban-card');
    if (card) {
      await card.click({ count: 2 });
      await wait(3000);
      console.log('  After dblclick URL:', p.url());
      await shot(p, 'task_detail_dblclick.png', 300);
    }

    // Check if there's a "view details" button inside the card
    await p.evaluate(() => {
      const cards = Array.from(document.querySelectorAll('.task-card-modern, .task-card, .kanban-card'));
      if (cards[0]) {
        // Hover to reveal buttons
        cards[0].dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
        cards[0].dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
      }
    });
    await wait(500);
    const hoverBtns = await p.evaluate(() => {
      const cards = Array.from(document.querySelectorAll('.task-card-modern, .task-card, .kanban-card'));
      if (!cards[0]) return [];
      return Array.from(cards[0].querySelectorAll('button, a')).map(b => ({ text: b.textContent.trim(), cls: b.className.substring(0,40) }));
    });
    console.log('  Hover buttons on card:', hoverBtns);

    if (hoverBtns.length > 0) {
      await p.evaluate(() => {
        const cards = Array.from(document.querySelectorAll('.task-card-modern, .task-card, .kanban-card'));
        if (cards[0]) {
          cards[0].dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
          const btn = cards[0].querySelector('button, a');
          if (btn) btn.click();
        }
      });
      await wait(3000);
      await shot(p, 'task_detail.png', 300);
    }

    await ctx.close();
  }

  // ─── [B] Task detail via direct API-known route /Tasks/... ────────────────
  console.log('\n[B] Task via Tasks route');
  {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: 1440, height: 900 });
    p.on('dialog', async d => { try { await d.accept(); } catch(e){} });
    await login(p, ILABIDI.email, ILABIDI.pass);

    // Try common task detail routes
    const taskRoutes = ['/Tasks/12', '/Task/12', '/tasks/12', '/Project/4/task/12'];
    for (const route of taskRoutes) {
      await go(p, route, 3000).catch(() => {});
      const url = p.url();
      console.log('  Route', route, '→', url);
      if (!url.includes('/login') && !url.match(/\/(home|Project)$/i)) {
        await shot(p, 'task_detail_route.png', 500);
        break;
      }
    }

    await ctx.close();
  }

  // ─── [C] SIMEG AI Chat at /SIMEG-AI ───────────────────────────────────────
  console.log('\n[C] SIMEG AI at /SIMEG-AI');
  {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: 1440, height: 900 });
    p.on('dialog', async d => { try { await d.accept(); } catch(e){} });
    await login(p, MANAGER.email, MANAGER.pass);

    await go(p, '/SIMEG-AI', 4000);
    console.log('  SIMEG-AI URL:', p.url());

    const pageInfo = await p.evaluate(() => {
      const inputs = Array.from(document.querySelectorAll('input, textarea')).map(i => ({
        type: i.type, ph: i.placeholder, cls: i.className.substring(0, 60)
      }));
      const btns = Array.from(document.querySelectorAll('button')).map(b => b.textContent.trim()).filter(t=>t);
      return { url: location.href, inputs, btns: btns.slice(0, 20), title: document.title };
    });
    console.log('  SIMEG-AI info:', JSON.stringify(pageInfo, null, 2).substring(0, 600));
    await shot(p, 'simeg_ai_page.png', 500);

    // Type a question in whatever input exists
    const inputSel = await p.$('textarea, input[type="text"], input:not([type="email"]):not([type="password"])');
    if (inputSel) {
      const ph = await inputSel.evaluate(el => el.placeholder);
      console.log('  Input found with placeholder:', ph);
      await inputSel.click();
      await inputSel.type('Quels projets ont des tâches en retard?', { delay: 30 });
      await wait(500);
      // Press Enter or click send button
      await inputSel.press('Enter');
      await wait(8000);
      await shot(p, 'ai_chat_response.png');
      console.log('  AI URL after message:', p.url());
    } else {
      console.log('  No text input found at /SIMEG-AI');
      await shot(p, 'ai_chat_response.png', 0);
    }

    // Also try clicking smart_toy icon from the floating chat button in any page
    await go(p, '/Dashboard', 3000);
    const chatToggle = await p.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const b = btns.find(b => b.innerHTML.includes('smart_toy') && b.className.includes('chat'));
      if (b) { b.click(); return b.className; }
      const b2 = btns.find(b => b.innerHTML.includes('smart_toy'));
      if (b2) { b2.click(); return 'smart_toy: ' + b2.className; }
      return null;
    });
    console.log('  Chat toggle:', chatToggle);
    await wait(3000);
    const chatPanel = await p.evaluate(() => {
      const panel = document.querySelector('[class*="chat-panel"], [class*="chatbot-panel"], [class*="ai-panel"]');
      const textarea = document.querySelector('[class*="chat"] textarea, [class*="message-input"]');
      return { panel: panel ? panel.className.substring(0, 80) : null, textarea: textarea ? textarea.placeholder : null };
    });
    console.log('  Chat panel:', chatPanel);
    if (chatPanel.textarea) {
      const ta = await p.$('[class*="chat"] textarea, [class*="message-input"], textarea');
      if (ta) {
        await ta.click();
        await ta.type('Quels projets ont des tâches en retard?', { delay: 30 });
        await wait(500);
        await ta.press('Enter');
        await wait(8000);
        await shot(p, 'ai_chat_floating.png');
      }
    } else {
      await shot(p, 'ai_chat_floating.png', 300);
    }

    await ctx.close();
  }

  // ─── [D] Notifications — use navbar quiz button ────────────────────────────
  console.log('\n[D] Notifications — navbar quiz icon');
  {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: 1440, height: 900 });
    p.on('dialog', async d => { try { await d.accept(); } catch(e){} });
    await login(p, ADMIN.email, ADMIN.pass);  // Admin has 150+ notifications

    await go(p, '/Dashboard', 3000);

    // Inspect navbar-actions container
    const navActionsInfo = await p.evaluate(() => {
      const container = document.querySelector('.navbar-actions');
      if (!container) return { found: false };
      const btns = Array.from(container.querySelectorAll('button'));
      return {
        found: true,
        containerHtml: container.innerHTML.substring(0, 400),
        btns: btns.map(b => ({ text: b.textContent.trim().substring(0,60), cls: b.className.substring(0,60), htmlLen: b.innerHTML.length }))
      };
    });
    console.log('  navbar-actions:', JSON.stringify(navActionsInfo, null, 2).substring(0, 600));

    // Click the quiz button (first button in navbar-actions)
    const notifClicked = await p.evaluate(() => {
      const container = document.querySelector('.navbar-actions');
      if (!container) return 'no navbar-actions';
      const btns = Array.from(container.querySelectorAll('button'));
      const quizBtn = btns.find(b => b.innerHTML.includes('quiz') || b.querySelector('.mat-icon')?.textContent === 'quiz');
      if (quizBtn) {
        quizBtn.click();
        return 'quiz-btn clicked: ' + quizBtn.textContent.trim().substring(0, 40);
      }
      if (btns[0]) {
        btns[0].click();
        return 'first-btn: ' + btns[0].textContent.trim().substring(0, 40);
      }
      return null;
    });
    console.log('  Notif click:', notifClicked);
    await wait(3000);

    // Check if panel opened
    const panelInfo = await p.evaluate(() => {
      const overlay = document.querySelector('.cdk-overlay-container, [class*="notif-dropdown"], [class*="notification-panel"]');
      return overlay ? { found: true, cls: overlay.className.substring(0, 80), text: overlay.textContent.trim().substring(0, 200) } : { found: false };
    });
    console.log('  Panel:', panelInfo);
    await shot(p, 'notifications_panel.png', 300);

    // Also navigate to /Notifications if route exists
    await go(p, '/Notifications', 3000).catch(() => {});
    if (!p.url().includes('/login')) {
      console.log('  Notifications route:', p.url());
      await shot(p, 'notifications_page.png', 500);
    }

    await ctx.close();
  }

  // ─── [E] Leave risk — show the inline AI result panel after clicking ───────
  console.log('\n[E] Leave risk — inline result screenshot');
  {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: 1440, height: 900 });
    p.on('dialog', async d => { try { await d.accept(); } catch(e){} });
    await login(p, ADMIN.email, ADMIN.pass);

    await go(p, '/Leave', 3000);

    // Pending tab
    await p.evaluate(() => {
      const all = Array.from(document.querySelectorAll('button, [role="tab"]'));
      const t = all.find(el => /pending|approbation/i.test(el.textContent));
      if (t) t.click();
    });
    await wait(2500);

    // Scroll down to see all pending leaves
    await p.evaluate(() => window.scrollTo(0, 200));
    await wait(500);

    // Click analyze
    const analyzeInfo = await p.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const b = btns.find(b => /analyz|psychology/i.test(b.innerHTML + b.textContent));
      if (b) {
        const rect = b.getBoundingClientRect();
        b.click();
        return { text: b.textContent.trim(), rect: { top: rect.top, left: rect.left } };
      }
      return null;
    });
    console.log('  Analyze:', analyzeInfo);

    // Poll every 2s for up to 20s
    let resultText = '';
    for (let i = 0; i < 10; i++) {
      await wait(2000);
      const result = await p.evaluate(() => {
        // Check all possible result locations
        const selectors = [
          '.risk-analysis-result', '.ai-result', '.risk-panel',
          '[class*="risk-result"]', '[class*="ai-analysis"]',
          'mat-dialog-container', '.cdk-overlay-pane mat-card',
          '.approval-card .ai-content', '.leave-card .analysis'
        ];
        for (const sel of selectors) {
          const el = document.querySelector(sel);
          if (el && el.textContent.trim().length > 30) {
            return { selector: sel, text: el.textContent.trim().substring(0, 300) };
          }
        }
        // Check for newly appeared content
        const pageText = document.body.textContent;
        const hasResult = pageText.includes('risk score') || pageText.includes('Risk Score') ||
                          pageText.includes('conflict') || pageText.includes('score') ||
                          pageText.includes('analyse') || pageText.includes('analysis');
        return { selector: null, hasResult, pageLength: pageText.length };
      });
      console.log(`  Poll ${i}:`, result);
      if (result.selector) {
        resultText = result.text;
        break;
      }
      if (result.hasResult) break;
    }

    await shot(p, 'leave_risk_analysis.png', 300);

    // Also take a full-page shot to capture everything
    await p.screenshot({ path: path.join(SHOTS, 'leave_risk_fullpage.png'), fullPage: true }).catch(() => {});
    console.log('  ✓ leave_risk_fullpage.png');

    await ctx.close();
  }

  await browser.close();
  console.log('\n✅ Final detail fixes done!');
})();
