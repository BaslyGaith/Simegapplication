/**
 * retake_ai_shots.js — Retake AI screenshots with updated Groq API key
 * Targets: leave_risk_analysis.png, simeg_ai_chat.png, ai_chat_response.png
 */
const puppeteer = require('puppeteer');
const path = require('path');
const SHOTS = path.join(__dirname, 'screenshots');
const BASE = 'http://localhost:4200';
const API  = 'http://localhost:8082';

const ADMIN   = { email: 'vermeghelp@gmail.com', pass: 'vermeghelp@26' };
const MANAGER = { email: 'kmazhoudi@vermeg.com',  pass: 'Simeg@2025!' };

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
  await page.goto(BASE + url, { waitUntil: 'domcontentloaded', timeout: 20000 });
  await wait(extraWait);
}

(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900']
  });

  // ── [1] LEAVE RISK ANALYSIS — Admin clicks "Analyze Risk with AI" ──────────
  console.log('\n[1] Leave Risk Analysis with AI (admin)');
  {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: 1440, height: 900 });
    p.on('dialog', async d => { try { await d.accept(); } catch(e){} });
    await login(p, ADMIN.email, ADMIN.pass);

    await go(p, '/Leave', 3000);

    // Click Pending Approvals tab
    await p.evaluate(() => {
      const all = Array.from(document.querySelectorAll('button, [role="tab"]'));
      const t = all.find(el => /pending|approbation/i.test(el.textContent));
      if (t) t.click();
    });
    await wait(3000);
    await shot(p, 'leave_pending_admin.png', 300);

    // Click "Analyze Risk with AI"
    const clicked = await p.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const b = btns.find(b => /psychology|analyz|risk.*ai|ai.*risk/i.test(b.innerHTML + b.textContent));
      if (b) { b.click(); return b.textContent.trim(); }
      return null;
    });
    console.log('  Clicked:', clicked);

    // Poll for AI result — up to 40 seconds
    console.log('  Waiting for Groq AI response...');
    let resultFound = false;
    for (let i = 0; i < 20; i++) {
      await wait(2000);
      const state = await p.evaluate(() => {
        // Check for risk panel / modal / inline result
        const selectors = [
          '.risk-analysis-result', '.ai-result', '.risk-panel', '[class*="risk-result"]',
          '[class*="ai-analysis"]', 'mat-dialog-container', '.cdk-overlay-pane mat-card',
          '[class*="analysis-panel"]', '.leave-risk-card', '[class*="risk-card"]',
          '[class*="score"]', '[class*="impact"]'
        ];
        for (const sel of selectors) {
          const el = document.querySelector(sel);
          if (el && el.textContent.trim().length > 50) {
            return { found: true, sel, text: el.textContent.trim().substring(0, 300) };
          }
        }
        // Check page for risk/score keywords
        const body = document.body.textContent;
        const hasAI = /risk score|score.*risque|impact.*projet|tâches.*critiques|conflicting|concurrent/i.test(body);
        // Also check button state change (button goes back to normal)
        const analyzeBtn = Array.from(document.querySelectorAll('button'))
          .find(b => /psychology|analyz/i.test(b.innerHTML));
        const btnText = analyzeBtn ? analyzeBtn.textContent.trim() : '';
        return { found: false, hasAI, pageLen: body.length, btnText };
      });
      console.log(`  Poll ${i+1}/20:`, state);
      if (state.found || state.hasAI) {
        resultFound = true;
        break;
      }
      if (i === 4) await shot(p, 'leave_risk_loading.png', 100); // capture loading state
    }

    await shot(p, 'leave_risk_analysis.png');
    console.log('  Result found:', resultFound);

    // Also scroll down to capture inline AI panel if not modal
    await p.evaluate(() => window.scrollTo(0, 500));
    await wait(500);
    await shot(p, 'leave_risk_analysis_scrolled.png', 300);

    // Full page screenshot
    await p.screenshot({ path: path.join(SHOTS, 'leave_risk_fullpage_ai.png'), fullPage: true });
    console.log('  ✓ leave_risk_fullpage_ai.png');

    await ctx.close();
  }

  // ── [2] AI CHAT — floating widget, type question, wait for Groq response ──
  console.log('\n[2] SIMEG AI Chat with Groq response');
  {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: 1440, height: 900 });
    p.on('dialog', async d => { try { await d.accept(); } catch(e){} });
    await login(p, MANAGER.email, MANAGER.pass);

    await go(p, '/home', 3000);

    // Open chat widget
    await p.evaluate(() => {
      const btn = document.querySelector('button.chat-toggle-btn');
      if (btn) btn.click();
    });
    await wait(2500);
    await shot(p, 'ai_chat_open.png', 300);

    // Type message via JS (input is hidden but functional)
    const question = 'Quels projets ont des tâches en retard ce mois-ci ?';
    await p.evaluate((msg) => {
      const input = document.querySelector('input.chat-input, .chat-area input, [class*="chat"] input:not([type="email"]):not([type="password"])');
      if (!input) return false;
      input.focus();
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      setter.call(input, msg);
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    }, question);
    await wait(500);

    // Take screenshot with typed message
    await shot(p, 'ai_chat_typed.png', 200);

    // Send the message
    await p.keyboard.press('Enter');
    console.log('  Message sent, waiting for Groq AI response...');

    // Poll for response — up to 40 seconds
    let responseFound = false;
    for (let i = 0; i < 20; i++) {
      await wait(2000);
      const state = await p.evaluate(() => {
        // Check chat messages area
        const messages = document.querySelectorAll('[class*="message"], [class*="chat-msg"], [class*="bot-msg"], [class*="ai-msg"], [class*="response"]');
        const chatArea = document.querySelector('[class*="chat-area"], [class*="messages"], .chat-body');
        const bodyText = chatArea ? chatArea.textContent.trim() : '';
        const inputVal = document.querySelector('input.chat-input')?.value || '';
        return {
          msgCount: messages.length,
          chatAreaLen: bodyText.length,
          chatAreaText: bodyText.substring(0, 200),
          inputCleared: inputVal === '',
          inputVal
        };
      });
      console.log(`  Poll ${i+1}:`, state);
      if (state.chatAreaLen > 100 || (state.inputCleared && i > 2)) {
        responseFound = true;
        break;
      }
    }

    await shot(p, 'ai_chat_response.png');
    await shot(p, 'simeg_ai_chat.png', 300);
    console.log('  Response found:', responseFound);

    // Also ask a second question about leave risk
    const q2 = 'Analyse le risque pour la demande de congé de Wael Khannassa';
    await p.evaluate((msg) => {
      const input = document.querySelector('input.chat-input, .chat-area input');
      if (!input) return;
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      setter.call(input, msg);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }, q2);
    await wait(300);
    await p.keyboard.press('Enter');
    await wait(20000); // Wait longer for second response
    await shot(p, 'simeg_ai_chat_leave.png');

    await ctx.close();
  }

  // ── [3] MANAGER — Leave pending with AI risk for kmazhoudi's team ─────────
  console.log('\n[3] kmazhoudi pending approvals + AI risk');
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

    const pendingCount = await p.evaluate(() => {
      const badge = document.querySelector('[class*="pending"] .badge, [class*="count"], .mat-badge-content');
      const tabText = Array.from(document.querySelectorAll('button, [role="tab"]'))
        .find(el => /pending/i.test(el.textContent))?.textContent?.trim();
      return { badge: badge?.textContent, tabText };
    });
    console.log('  Pending count:', pendingCount);
    await shot(p, 'leave_pending_approvals.png', 300);

    // Check for analyze button
    const hasAnalyze = await p.evaluate(() => {
      return Array.from(document.querySelectorAll('button'))
        .some(b => /psychology|analyz|risk/i.test(b.innerHTML + b.textContent));
    });
    console.log('  Has analyze button:', hasAnalyze);

    if (hasAnalyze) {
      await p.evaluate(() => {
        const b = Array.from(document.querySelectorAll('button'))
          .find(b => /psychology|analyz|risk/i.test(b.innerHTML + b.textContent));
        if (b) b.click();
      });
      console.log('  Clicked analyze, waiting for AI...');
      await wait(20000);
      await shot(p, 'leave_risk_analysis.png');
    }

    await ctx.close();
  }

  await browser.close();
  console.log('\n✅ AI screenshots retake done!');
})();
