/**
 * fix_send_button.js — Fix AI chat send button + better leave risk screenshot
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

  // ── [1] Leave risk — get good screenshot of the ai-risk-report card ───────
  console.log('\n[1] Leave risk with ai-risk-report visible');
  {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: 1440, height: 900 });
    p.on('dialog', async d => { try { await d.accept(); } catch(e){} });
    await login(p, ADMIN.email, ADMIN.pass);
    await go(p, '/Leave', 3000);
    await p.evaluate(() => {
      const t = Array.from(document.querySelectorAll('button,[role="tab"]'))
        .find(el => /pending|approbation/i.test(el.textContent));
      if (t) t.click();
    });
    await wait(2500);

    // Click analyze
    await p.evaluate(() => {
      const b = Array.from(document.querySelectorAll('button'))
        .find(b => /psychology|analyz|risk/i.test(b.innerHTML + b.textContent));
      if (b) b.click();
    });

    // Wait for ai-risk-report to appear
    await p.waitForSelector('.ai-risk-report', { timeout: 15000 }).catch(() => console.log('  waitFor timeout'));
    await wait(1000);

    // Scroll to show the ai-risk-report card fully
    await p.evaluate(() => {
      const riskCard = document.querySelector('.ai-risk-report');
      if (riskCard) riskCard.scrollIntoView({ behavior: 'instant', block: 'center' });
    });
    await wait(500);

    // Check what the risk report shows
    const riskContent = await p.evaluate(() => {
      const card = document.querySelector('.ai-risk-report');
      return card ? {
        cls: card.className,
        html: card.outerHTML.substring(0, 800),
        text: card.textContent.trim().substring(0, 400)
      } : null;
    });
    console.log('  Risk card content:', JSON.stringify(riskContent, null, 2));

    await shot(p, 'leave_risk_analysis.png', 300);
    await p.screenshot({ path: path.join(SHOTS, 'leave_risk_analysis_full.png'), fullPage: true });
    console.log('  ✓ leave_risk_analysis_full.png');

    await ctx.close();
  }

  // ── [2] SIMEG AI Chat — correct send button ───────────────────────────────
  console.log('\n[2] AI Chat — correct send button');
  {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: 1440, height: 900 });
    p.on('dialog', async d => { try { await d.accept(); } catch(e){} });
    await login(p, MANAGER.email, MANAGER.pass);
    await go(p, '/home', 3000);

    // Open chat
    await p.evaluate(() => document.querySelector('button.chat-toggle-btn')?.click());
    await wait(2500);

    // Verify chat is open and get button inventory
    const btnInventory = await p.evaluate(() => {
      const wrapper = document.querySelector('.ai-chat-wrapper');
      const allBtns = Array.from(document.querySelectorAll('button'));
      return {
        wrapperExists: !!wrapper,
        wrapperText: wrapper?.textContent?.trim()?.substring(0, 100),
        allBtns: allBtns.map(b => ({
          text: b.textContent.trim().substring(0, 30),
          cls: b.className.substring(0, 60),
          insideWrapper: wrapper ? wrapper.contains(b) : false
        }))
      };
    });
    console.log('  Button inventory:', JSON.stringify(btnInventory.allBtns.filter(b => b.insideWrapper)));

    // Screenshot: AI chat showing welcome message
    await shot(p, 'ai_chat_open.png', 300);

    // Type the question
    const question = 'Quels projets ont des tâches en retard ce mois-ci ?';
    await p.evaluate((msg) => {
      const input = document.querySelector('input.chat-input');
      if (!input) return false;
      input.focus();
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      setter.call(input, msg);
      input.dispatchEvent(new Event('input', { bubbles: true }));
      return true;
    }, question);
    await wait(300);
    await shot(p, 'ai_chat_typed.png', 200);

    // Click the CORRECT send button — the one with "send" text that's INSIDE the chat-window
    const sendResult = await p.evaluate(() => {
      // Find buttons inside ai-chat-wrapper, skip the toggle btn
      const wrapper = document.querySelector('.ai-chat-wrapper');
      const btns = Array.from(wrapper?.querySelectorAll('button') || []);
      // Filter out the chat-toggle-btn
      const notToggle = btns.filter(b => !b.classList.contains('chat-toggle-btn'));
      console.log('buttons in wrapper:', notToggle.map(b => b.textContent.trim() + '|' + b.className.substring(0,40)));
      // Click the one with "send" text
      const sendBtn = notToggle.find(b => b.textContent.trim() === 'send' || b.innerHTML.includes('>send<'));
      if (sendBtn) { sendBtn.click(); return 'send: ' + sendBtn.className; }
      // Click the last button in wrapper (usually send)
      if (notToggle.length > 0) {
        notToggle[notToggle.length - 1].click();
        return 'last-btn: ' + notToggle[notToggle.length - 1].textContent.trim();
      }
      return null;
    });
    console.log('  Send result:', sendResult);

    // If still not sent, try keyboard Enter
    if (!sendResult) {
      await p.keyboard.press('Enter');
      console.log('  Used Enter fallback');
    }

    console.log('  Waiting for Groq response...');
    // Poll for response in .ai-chat-wrapper (not .chat-area)
    let gotResponse = false;
    for (let i = 0; i < 25; i++) {
      await wait(2000);
      const state = await p.evaluate(() => {
        const wrapper = document.querySelector('.ai-chat-wrapper');
        if (!wrapper) return { open: false };
        const text = wrapper.textContent.trim();
        // Count messages: look for multiple message bubbles
        const msgBubbles = wrapper.querySelectorAll('[class*="message"], [class*="bubble"], [class*="response"], p:not([class])');
        const input = wrapper.querySelector('input');
        return {
          open: true,
          len: text.length,
          text: text.substring(0, 300),
          msgCount: msgBubbles.length,
          inputCleared: (input?.value || '') === ''
        };
      });
      console.log(`  Poll ${i+1}: len=${state.len}, msgs=${state.msgCount}, cleared=${state.inputCleared}`);
      if (state.len > 300 || (state.inputCleared && state.len > 100)) {
        gotResponse = true;
        console.log('  Response received:', state.text.substring(0, 200));
        break;
      }
    }

    await shot(p, 'ai_chat_response.png');
    await shot(p, 'simeg_ai_chat.png', 300);
    console.log('  Got response:', gotResponse);

    await ctx.close();
  }

  // ── [3] Leave risk for wkhannassa (ilabidi approves) — June 2025 ──────────
  console.log('\n[3] Leave risk with ilabidi as approver');
  {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: 1440, height: 900 });
    p.on('dialog', async d => { try { await d.accept(); } catch(e){} });
    await login(p, 'ilabidi@vermeg.com', 'Simeg@2025!');
    await go(p, '/Leave', 3000);

    // Check pending for ilabidi (wkhannassa's leave should be here)
    const tabs = await p.evaluate(() =>
      Array.from(document.querySelectorAll('button,[role="tab"]'))
        .map(t => t.textContent.trim()).filter(t => t && t.length < 60)
    );
    console.log('  Tabs:', tabs);

    await p.evaluate(() => {
      const t = Array.from(document.querySelectorAll('button,[role="tab"]'))
        .find(el => /pending|approbation/i.test(el.textContent));
      if (t) t.click();
    });
    await wait(2500);
    await shot(p, 'leave_pending_ilabidi.png', 300);

    const pendingCards = await p.evaluate(() => {
      const cards = document.querySelectorAll('.approval-card, .pending-card, .leave-card');
      return Array.from(cards).map(c => c.textContent.trim().substring(0, 100).replace(/\s+/g,' '));
    });
    console.log('  Pending cards:', pendingCards);

    if (pendingCards.length > 0) {
      await p.evaluate(() => {
        const b = Array.from(document.querySelectorAll('button'))
          .find(b => /psychology|analyz|risk/i.test(b.innerHTML + b.textContent));
        if (b) b.click();
      });
      await p.waitForSelector('.ai-risk-report', { timeout: 15000 }).catch(() => {});
      await wait(1000);
      await p.evaluate(() => {
        const riskCard = document.querySelector('.ai-risk-report');
        if (riskCard) riskCard.scrollIntoView({ behavior: 'instant', block: 'center' });
      });
      await shot(p, 'leave_risk_ilabidi.png', 500);
    }

    await ctx.close();
  }

  await browser.close();
  console.log('\n✅ Done!');
})();
