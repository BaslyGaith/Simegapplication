/**
 * intercept_chat.js — Intercept network to find AI chat API + console errors
 */
const puppeteer = require('puppeteer');
const path = require('path');
const SHOTS = path.join(__dirname, 'screenshots');
const BASE = 'http://localhost:4200';
const API  = 'http://localhost:8082';

const MANAGER = { email: 'kmazhoudi@vermeg.com', pass: 'Simeg@2025!' };
const wait = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900']
  });
  const ctx = await browser.createBrowserContext();
  const p = await ctx.newPage();
  await p.setViewport({ width: 1440, height: 900 });

  // Capture ALL console messages
  const consoleLogs = [];
  p.on('console', msg => {
    const txt = msg.text();
    consoleLogs.push({ type: msg.type(), text: txt.substring(0, 200) });
    if (msg.type() === 'error') console.log('  [console error]', txt.substring(0, 150));
  });

  // Intercept ALL network requests
  const requests = [];
  await p.setRequestInterception(true);
  p.on('request', req => {
    const url = req.url();
    if (!url.includes('localhost:4200') && !url.includes('google') && !url.includes('fonts') && !url.includes('analytics')) {
      requests.push({ type: 'REQ', method: req.method(), url: url.replace(API, ''), body: req.postData()?.substring(0, 200) });
    }
    req.continue();
  });
  p.on('response', async res => {
    const url = res.url();
    if (url.includes('localhost:8082') && (url.includes('chat') || url.includes('groq') || url.includes('ai') || url.includes('llm'))) {
      const body = await res.text().catch(() => '');
      requests.push({ type: 'RES', status: res.status(), url: url.replace(API, ''), body: body.substring(0, 300) });
    }
  });

  // Login
  await p.goto(BASE + '/login', { waitUntil: 'networkidle2', timeout: 20000 });
  await p.waitForSelector('input[type="email"]', { timeout: 10000 });
  await p.click('input[type="email"]', { clickCount: 3 });
  await p.type('input[type="email"]', MANAGER.email, { delay: 25 });
  await p.click('input[type="password"]', { clickCount: 3 });
  await p.type('input[type="password"]', MANAGER.pass, { delay: 25 });
  await p.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button'))
      .find(b => b.type === 'submit' || /sign in|connexion/i.test(b.textContent.trim()));
    if (btn) btn.click();
  });
  await wait(5000);

  await p.goto(BASE + '/home', { waitUntil: 'domcontentloaded', timeout: 20000 });
  await wait(3000);

  // Clear request log (remove login noise)
  requests.length = 0;
  consoleLogs.length = 0;

  // Open chat
  await p.evaluate(() => document.querySelector('button.chat-toggle-btn')?.click());
  await wait(2000);

  // Type and send
  await p.evaluate((msg) => {
    const input = document.querySelector('input.chat-input');
    if (!input) return;
    input.focus();
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, msg);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }, 'Quels projets ont des tâches en retard ?');
  await wait(300);

  // Click send
  await p.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('.ai-chat-wrapper button'));
    const sendBtn = btns.find(b => !b.classList.contains('chat-toggle-btn'));
    if (sendBtn) sendBtn.click();
  });

  // Wait and capture network activity
  await wait(15000);

  console.log('\n=== NETWORK REQUESTS AFTER SEND ===');
  console.log(JSON.stringify(requests, null, 2));

  console.log('\n=== CONSOLE ERRORS ===');
  const errors = consoleLogs.filter(l => l.type === 'error');
  console.log(JSON.stringify(errors.slice(0, 10), null, 2));

  // Also check Angular service calls via window
  const serviceInfo = await p.evaluate(() => {
    // Check if there's an Angular service exposed
    const ng = window.ng;
    return {
      url: location.href,
      chatInputVal: document.querySelector('input.chat-input')?.value || '',
      wrapperLen: document.querySelector('.ai-chat-wrapper')?.textContent?.length || 0,
      wrapperText: document.querySelector('.ai-chat-wrapper')?.textContent?.trim()?.substring(0, 400) || ''
    };
  });
  console.log('\n=== PAGE STATE ===');
  console.log(JSON.stringify(serviceInfo, null, 2));

  // Final screenshot
  await wait(500);
  await p.screenshot({ path: path.join(SHOTS, 'ai_chat_intercept.png') });
  console.log('\n  ✓ ai_chat_intercept.png');

  await browser.close();
})();
