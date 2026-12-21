/**
 * fix_ai_notif.js — AI Chat (admin role) + Notifications (quiz btn) + Task/12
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

  // ─── [A] AI Chat — try admin + all possible routes ────────────────────────
  console.log('\n[A] AI Chat (admin)');
  {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: 1440, height: 900 });
    p.on('dialog', async d => { try { await d.accept(); } catch(e){} });
    await login(p, ADMIN.email, ADMIN.pass);

    const aiRoutes = ['/Chatbot', '/SIMEG-AI', '/chat', '/Chat', '/AI', '/chatbot', '/simegai'];
    for (const route of aiRoutes) {
      await go(p, route, 3000);
      const isLogin = await p.evaluate(() =>
        document.querySelector('input[type="email"]') !== null
      );
      console.log('  Route', route, '→', p.url(), isLogin ? '(login)' : '(ok)');
      if (!isLogin) {
        await shot(p, 'ai_chat_page.png', 500);
        // Try to interact
        const input = await p.$('textarea, input[type="text"]');
        if (input) {
          await input.click();
          await input.type('Quel est le statut des projets en cours?', { delay: 30 });
          await wait(500);
          await input.press('Enter');
          await wait(10000);
          await shot(p, 'ai_chat_response.png');
        }
        break;
      }
    }

    // If all routes show login, use floating smart_toy button approach
    // The smart_toy button is at the bottom right of the page
    await go(p, '/home', 3000);
    const smartToyInfo = await p.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const sb = btns.filter(b => b.innerHTML.includes('smart_toy'));
      return sb.map(b => ({ cls: b.className.substring(0,80), text: b.textContent.trim(), rect: b.getBoundingClientRect() }));
    });
    console.log('  smart_toy buttons:', JSON.stringify(smartToyInfo));

    // Click smart_toy button (floating chat widget)
    const chatOpened = await p.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const sb = btns.find(b => b.innerHTML.includes('smart_toy'));
      if (sb) { sb.click(); return { cls: sb.className, text: sb.textContent.trim() }; }
      return null;
    });
    console.log('  Chat opened:', chatOpened);
    await wait(3000);

    // Check what appeared
    const chatWidgetInfo = await p.evaluate(() => {
      const overlays = document.querySelectorAll('[class*="chat"], [class*="bot"], [class*="assistant"], [class*="ai-"]');
      const textareas = document.querySelectorAll('textarea');
      return {
        overlays: Array.from(overlays).slice(0, 5).map(e => e.tagName + ':' + e.className.substring(0, 60)),
        textareas: Array.from(textareas).map(t => t.placeholder || t.className.substring(0, 40))
      };
    });
    console.log('  Chat widget:', chatWidgetInfo);
    await shot(p, 'ai_chat_widget.png', 300);

    // Type in the textarea if it exists
    const ta = await p.$('textarea');
    if (ta) {
      await ta.click();
      await ta.type('Analyse les projets en retard et donne-moi un résumé', { delay: 30 });
      await wait(500);
      await ta.press('Enter');
      await wait(10000);
      await shot(p, 'ai_chat_response.png');
    }

    await ctx.close();
  }

  // ─── [B] Notifications — inspect home page properly ───────────────────────
  console.log('\n[B] Notifications');
  {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: 1440, height: 900 });
    p.on('dialog', async d => { try { await d.accept(); } catch(e){} });
    await login(p, ADMIN.email, ADMIN.pass);

    await go(p, '/home', 3000);

    // Full DOM inspection of all buttons in the header/nav area
    const headerInfo = await p.evaluate(() => {
      // Find the header/navbar element
      const headers = document.querySelectorAll('header, nav, app-navbar, .navbar, .header, .topbar, [class*="nav"]');
      const headerEls = Array.from(headers).map(h => ({
        tag: h.tagName,
        cls: h.className.substring(0, 60),
        btns: Array.from(h.querySelectorAll('button')).map(b => ({
          text: b.textContent.trim().substring(0, 40),
          cls: b.className.substring(0, 50),
          html: b.innerHTML.substring(0, 100)
        }))
      })).filter(h => h.btns.length > 0);

      // All buttons in top 100px
      const allBtns = Array.from(document.querySelectorAll('button'));
      const topBtns = allBtns.filter(b => {
        const rect = b.getBoundingClientRect();
        return rect.top < 100;
      }).map(b => ({
        text: b.textContent.trim().substring(0, 40),
        cls: b.className.substring(0, 50),
        top: Math.round(b.getBoundingClientRect().top),
        left: Math.round(b.getBoundingClientRect().left)
      }));

      return { headerEls: headerEls.slice(0, 3), topBtns };
    });
    console.log('  Header info:', JSON.stringify(headerInfo, null, 2).substring(0, 800));

    // Click button in top area that's not navigation
    const notifBtnClick = await p.evaluate(() => {
      const allBtns = Array.from(document.querySelectorAll('button'));
      const topBtns = allBtns.filter(b => {
        const rect = b.getBoundingClientRect();
        return rect.top < 100 && rect.top > 0 && rect.left > 200;
      });
      // Try the one with notification/quiz content
      const quizBtn = topBtns.find(b => b.innerHTML.includes('quiz') || b.innerHTML.includes('notification') || b.innerHTML.includes('badge'));
      if (quizBtn) {
        quizBtn.click();
        return 'quiz/notif: ' + quizBtn.textContent.trim().substring(0,40);
      }
      // Try right-most button in top bar (often notifications)
      topBtns.sort((a, b) => b.getBoundingClientRect().left - a.getBoundingClientRect().left);
      if (topBtns[0]) {
        topBtns[0].click();
        return 'rightmost: ' + topBtns[0].textContent.trim().substring(0, 40);
      }
      return null;
    });
    console.log('  Notif click:', notifBtnClick);
    await wait(2500);
    await shot(p, 'notifications_panel.png', 300);

    // Navigate to /Notifications page
    await go(p, '/Notifications', 3000);
    console.log('  Notifications page URL:', p.url());
    await shot(p, 'notifications_page.png', 500);

    await ctx.close();
  }

  // ─── [C] Task/12 — Management task (should have subtasks) ────────────────
  console.log('\n[C] Task 12 detail (Management + subtasks)');
  {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: 1440, height: 900 });
    p.on('dialog', async d => { try { await d.accept(); } catch(e){} });
    await login(p, ILABIDI.email, ILABIDI.pass);

    await go(p, '/Tasks/12', 4000);
    console.log('  Task 12 URL:', p.url());

    const taskInfo = await p.evaluate(() => {
      const h2 = Array.from(document.querySelectorAll('h1, h2, h3, [class*="task-title"]')).map(e => e.textContent.trim());
      const subtasks = document.querySelectorAll('[class*="subtask"], [class*="sub-task"], [class*="checklist"]');
      const sections = Array.from(document.querySelectorAll('[class*="section"], mat-expansion-panel, [class*="panel"]'))
        .map(e => e.textContent.trim().substring(0, 60).replace(/\s+/g,' '));
      return { headings: h2.slice(0, 8), subtaskCount: subtasks.length, sections: sections.slice(0, 8) };
    });
    console.log('  Task 12 info:', JSON.stringify(taskInfo, null, 2));
    await shot(p, 'task_detail_subtasks.png');

    // Also take Task 4 (first card)
    await go(p, '/Tasks/4', 4000);
    await shot(p, 'task_detail.png', 500);

    await ctx.close();
  }

  // ─── [D] Wkhannassa leave new request — show form ────────────────────────
  console.log('\n[D] wkhannassa leave form screenshot');
  {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: 1440, height: 900 });
    p.on('dialog', async d => { try { await d.accept(); } catch(e){} });
    await login(p, 'wkhannassa@vermeg.com', 'Simeg@2025!');

    await go(p, '/Leave', 3000);
    await shot(p, 'leave_employee_view.png', 300);

    // Click new request
    await p.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const b = btns.find(b => /new|nouvelle|add|demande/i.test(b.textContent.trim()));
      if (b) b.click();
    });
    await wait(2500);
    await shot(p, 'leave_new_request_form.png');

    await ctx.close();
  }

  // ─── [E] Leave pending approvals — check kmazhoudi's pending (wkhannassa submitted) ──
  console.log('\n[E] kmazhoudi pending approvals after wkhannassa submit');
  {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: 1440, height: 900 });
    p.on('dialog', async d => { try { await d.accept(); } catch(e){} });
    await login(p, MANAGER.email, MANAGER.pass);

    await go(p, '/Leave', 3000);
    await p.evaluate(() => {
      const all = Array.from(document.querySelectorAll('button, [role="tab"]'));
      const t = all.find(el => /pending|approbation/i.test(el.textContent));
      if (t) t.click();
    });
    await wait(2500);

    const pendingInfo = await p.evaluate(() => {
      const cards = document.querySelectorAll('.pending-card, .approval-card, .leave-card, .leave-request-item, tr');
      const btns = Array.from(document.querySelectorAll('button')).map(b => ({
        text: b.textContent.trim().substring(0, 40),
        html: b.innerHTML.includes('psychology') ? 'has-psychology' : ''
      }));
      return { cardCount: cards.length, btns: btns.filter(b => b.text), pendingText: document.body.textContent.substring(0, 400) };
    });
    console.log('  Pending info:', JSON.stringify(pendingInfo, null, 2).substring(0, 500));
    await shot(p, 'leave_pending_approvals.png', 300);

    // If pending approvals exist, click analyze
    const hasAnalyzeBtn = await p.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      return btns.some(b => /psychology|analyz|risk/i.test(b.innerHTML + b.textContent));
    });
    if (hasAnalyzeBtn) {
      await p.evaluate(() => {
        const b = Array.from(document.querySelectorAll('button'))
          .find(b => /psychology|analyz|risk/i.test(b.innerHTML + b.textContent));
        if (b) b.click();
      });
      await wait(10000);  // Wait longer for AI
      await shot(p, 'leave_risk_analysis.png', 300);
    }

    await ctx.close();
  }

  await browser.close();
  console.log('\n✅ AI + Notif + Task fixes done!');
})();
