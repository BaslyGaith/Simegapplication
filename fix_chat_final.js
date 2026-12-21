/**
 * fix_chat_final.js — AI Chat via JS focus/type + Task/12 + Gantt export
 */
const puppeteer = require('puppeteer');
const path = require('path');
const SHOTS = path.join(__dirname, 'screenshots');
const BASE = 'http://localhost:4200';

const ADMIN   = { email: 'vermeghelp@gmail.com', pass: 'vermeghelp@26' };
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
  await page.goto(BASE + url, { waitUntil: 'domcontentloaded', timeout: 20000 });
  await wait(extraWait);
}

(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900']
  });

  // ─── [A] AI Chat — open widget + type via JS ──────────────────────────────
  console.log('\n[A] AI Chat widget');
  {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: 1440, height: 900 });
    p.on('dialog', async d => { try { await d.accept(); } catch(e){} });
    await login(p, ADMIN.email, ADMIN.pass);
    await go(p, '/home', 3000);

    // Open chat widget
    await p.evaluate(() => {
      const btn = document.querySelector('button.chat-toggle-btn');
      if (btn) btn.click();
    });
    await wait(2000);
    await shot(p, 'ai_chat_open.png', 300);

    // Inspect chat input
    const inputInfo = await p.evaluate(() => {
      const input = document.querySelector('input.chat-input, .chat-area input, .ai-chat-wrapper input');
      if (!input) return null;
      const rect = input.getBoundingClientRect();
      return {
        cls: input.className,
        placeholder: input.placeholder,
        visible: input.offsetParent !== null,
        rect: { top: rect.top, left: rect.left, width: rect.width, height: rect.height }
      };
    });
    console.log('  Chat input:', inputInfo);

    // Use JS to focus and set value, then dispatch events
    const typedOK = await p.evaluate((msg) => {
      const input = document.querySelector('input.chat-input, .chat-area input, .ai-chat-wrapper input');
      if (!input) return false;
      input.focus();
      // Use native value setter for Angular
      const nativeInputValueSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      nativeInputValueSetter.call(input, msg);
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    }, 'Quels projets ont des tâches en retard ce mois-ci?');
    console.log('  Typed:', typedOK);
    await wait(500);
    await shot(p, 'ai_chat_typed.png', 200);

    // Press Enter via keyboard
    await p.keyboard.press('Enter');
    await wait(10000); // Wait for AI response
    await shot(p, 'ai_chat_response.png');
    await shot(p, 'simeg_ai_chat.png', 200);

    await ctx.close();
  }

  // ─── [B] Task 12 + Task 4 detail ──────────────────────────────────────────
  console.log('\n[B] Task detail screenshots');
  {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: 1440, height: 900 });
    p.on('dialog', async d => { try { await d.accept(); } catch(e){} });
    await login(p, ILABIDI.email, ILABIDI.pass);

    // Task 4
    await go(p, '/Tasks/4', 4000);
    console.log('  T4 URL:', p.url());
    await shot(p, 'task_detail.png');

    // Task 12 (Management — has subtasks per earlier data)
    await go(p, '/Tasks/12', 5000);
    console.log('  T12 URL:', p.url());
    const t12Info = await p.evaluate(() => {
      const h = Array.from(document.querySelectorAll('h1,h2,h3,[class*="title"]')).map(e=>e.textContent.trim()).filter(t=>t);
      const subs = document.querySelectorAll('[class*="subtask"],[class*="sub-task"],[class*="checklist"]');
      return { headings: h.slice(0, 8), subtaskCount: subs.length };
    });
    console.log('  T12 info:', t12Info);
    await shot(p, 'task_detail_subtasks.png');

    await ctx.close();
  }

  // ─── [C] Gantt export + clean December view ───────────────────────────────
  console.log('\n[C] Gantt December + export');
  {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: 1920, height: 1080 });
    p.on('dialog', async d => { try { await d.accept(); } catch(e){} });
    await login(p, ILABIDI.email, ILABIDI.pass);

    const client = await p.target().createCDPSession();
    await client.send('Page.setDownloadBehavior', { behavior: 'deny' }).catch(() => {});

    await go(p, '/Project/4', 5000);
    await p.evaluate(() => {
      const all = Array.from(document.querySelectorAll('button, [role="tab"]'));
      const g = all.find(el => /\bgantt\b/i.test(el.textContent));
      if (g) g.click();
    });
    await wait(3000);
    await p.evaluate(() => {
      const sel = document.querySelector('select.filter-select');
      if (sel) {
        sel.value = '11';
        sel.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await wait(3000);
    await shot(p, 'gantt_view.png');
    await shot(p, 'gantt_december.png', 300);

    // Highlight CSV export button
    const exportFound = await p.evaluate(() => {
      const b = Array.from(document.querySelectorAll('button')).find(b => /export gantt|csv/i.test(b.textContent));
      if (b) {
        b.style.cssText += 'outline:4px solid #ff0000 !important;outline-offset:4px;box-shadow:0 0 8px rgba(255,0,0,0.5);';
        b.scrollIntoView({ block: 'nearest' });
        return b.textContent.trim();
      }
      return null;
    });
    console.log('  Export btn:', exportFound);
    await shot(p, 'gantt_export_csv.png', 500);

    await ctx.close();
  }

  // ─── [D] Notifications panel — use page.evaluate click by index ───────────
  console.log('\n[D] Notifications dropdown');
  {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: 1440, height: 900 });
    p.on('dialog', async d => { try { await d.accept(); } catch(e){} });
    await login(p, ADMIN.email, ADMIN.pass);
    await go(p, '/home', 3000);

    // List ALL buttons on the page with their full HTML (for debugging)
    const buttonHtmls = await p.evaluate(() => {
      return Array.from(document.querySelectorAll('button')).map((b, i) => ({
        i,
        text: b.textContent.trim().substring(0, 60),
        html: b.innerHTML.substring(0, 100),
        cls: b.className.substring(0, 80),
        visible: b.offsetParent !== null || getComputedStyle(b).display !== 'none'
      }));
    });
    console.log('  Buttons:', JSON.stringify(buttonHtmls.slice(0, 20)));

    // Find the button with "quiz" icon and matbadge (notifications)
    const notifResult = await p.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      for (const b of btns) {
        const html = b.innerHTML;
        if (html.includes('quiz') || html.includes('notification') || html.includes('bell')) {
          b.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
          return 'clicked via dispatchEvent: ' + b.textContent.trim().substring(0, 40) + ' | cls: ' + b.className.substring(0, 50);
        }
      }
      return null;
    });
    console.log('  Notif click:', notifResult);
    await wait(3000);
    await shot(p, 'notifications_panel.png', 300);

    // Inspect after click
    const afterClick = await p.evaluate(() => {
      const panes = document.querySelectorAll('.cdk-overlay-pane, mat-menu, [class*="dropdown"], [class*="panel"]');
      return Array.from(panes).map(e => e.tagName + ':' + e.className.substring(0, 60) + ' | ' + e.textContent.trim().substring(0, 80));
    });
    console.log('  After click panels:', afterClick.slice(0, 5));

    await ctx.close();
  }

  await browser.close();
  console.log('\n✅ Final cleanup done!');
})();
