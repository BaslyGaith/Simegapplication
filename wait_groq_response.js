/**
 * wait_groq_response.js — Wait for actual Groq AI response in chat
 */
const puppeteer = require('puppeteer');
const path = require('path');
const SHOTS = path.join(__dirname, 'screenshots');
const BASE = 'http://localhost:4200';

const MANAGER = { email: 'kmazhoudi@vermeg.com', pass: 'Simeg@2025!' };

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

async function shot(page, filename, extraWait = 0) {
  await wait(extraWait);
  await page.screenshot({ path: path.join(SHOTS, filename), fullPage: false });
  console.log('  ✓', filename);
}

(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900']
  });
  const ctx = await browser.createBrowserContext();
  const p = await ctx.newPage();
  await p.setViewport({ width: 1440, height: 900 });
  p.on('dialog', async d => { try { await d.accept(); } catch(e){} });

  await login(p, MANAGER.email, MANAGER.pass);
  await p.goto(BASE + '/home', { waitUntil: 'domcontentloaded', timeout: 20000 });
  await wait(3000);

  // Open AI chat widget
  await p.evaluate(() => document.querySelector('button.chat-toggle-btn')?.click());
  await wait(2000);
  await shot(p, 'ai_chat_open.png');

  // Type question
  await p.evaluate((msg) => {
    const input = document.querySelector('input.chat-input');
    if (!input) return;
    input.focus();
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, msg);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }, 'Quels projets ont des tâches en retard ce mois-ci ?');
  await wait(300);
  await shot(p, 'ai_chat_typed.png');

  // Click send (skip chat-toggle-btn)
  await p.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('.ai-chat-wrapper button'));
    const sendBtn = btns.find(b => !b.classList.contains('chat-toggle-btn'));
    if (sendBtn) sendBtn.click();
  });
  console.log('  Message sent, waiting up to 60s for Groq response...');

  // Take "sending" screenshot
  await shot(p, 'ai_chat_sent.png', 500);

  // Wait for response — poll up to 60 seconds, checking wrapper length growth
  let prevLen = 0;
  for (let i = 0; i < 30; i++) {
    await wait(2000);
    const st = await p.evaluate(() => {
      const w = document.querySelector('.ai-chat-wrapper');
      const t = w?.textContent?.trim() || '';
      // Check for streaming text (growing)
      const msgs = Array.from(w?.querySelectorAll('[class*="message"], [class*="bubble"], [class*="bot-msg"]') || []);
      return { len: t.length, text: t.substring(0, 500), msgCount: msgs.length };
    });
    console.log(`  Poll ${i+1}: len=${st.len} msgs=${st.msgCount}`);
    // If length grew significantly, response is coming in
    if (st.len > 300 || (st.len > prevLen + 50 && i > 2)) {
      console.log('  Response growing:', st.text.substring(0, 300));
    }
    prevLen = st.len;
    // Take screenshots at key points
    if (i === 2) await shot(p, 'ai_chat_loading.png');
    if (i === 9) await shot(p, 'ai_chat_partial.png');
    // Stop if we have a substantial response (> 600 chars = question + response)
    if (st.len > 600) {
      console.log('  Full response received!');
      break;
    }
  }

  await shot(p, 'ai_chat_response.png', 500);
  await shot(p, 'simeg_ai_chat.png', 200);

  // Get final content
  const finalContent = await p.evaluate(() => {
    const w = document.querySelector('.ai-chat-wrapper');
    return w?.textContent?.trim()?.substring(0, 600);
  });
  console.log('\n  Final chat content:\n', finalContent);

  await browser.close();
  console.log('\n✅ Done!');
})();
