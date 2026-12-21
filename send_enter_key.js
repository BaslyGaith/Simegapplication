/**
 * send_enter_key.js — Try Enter key event on focused input to trigger Angular
 */
const puppeteer = require('puppeteer');
const path = require('path');
const SHOTS = path.join(__dirname, 'screenshots');
const BASE = 'http://localhost:4200';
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

  // Capture API calls
  const apiCalls = [];
  await p.setRequestInterception(true);
  p.on('request', req => {
    if (req.url().includes('8082') && !req.url().includes('OPTIONS')) {
      apiCalls.push({ m: req.method(), u: req.url().replace('http://localhost:8082', '') });
    }
    req.continue();
  });

  // Login
  await p.goto(BASE + '/login', { waitUntil: 'networkidle2', timeout: 20000 });
  await p.waitForSelector('input[type="email"]', { timeout: 10000 });
  await p.click('input[type="email"]', { clickCount: 3 });
  await p.type('input[type="email"]', MANAGER.email, { delay: 25 });
  await p.click('input[type="password"]', { clickCount: 3 });
  await p.type('input[type="password"]', MANAGER.pass, { delay: 25 });
  await p.evaluate(() => {
    document.querySelectorAll('button')[0]?.click();
  });
  await wait(5000);

  await p.goto(BASE + '/home', { waitUntil: 'domcontentloaded', timeout: 20000 });
  await wait(3000);
  apiCalls.length = 0; // clear login noise

  // Open chat
  await p.evaluate(() => document.querySelector('button.chat-toggle-btn')?.click());
  await wait(2000);

  // Method 1: Set value + dispatch full keyboard sequence (Enter)
  await p.evaluate((msg) => {
    const input = document.querySelector('input.chat-input');
    if (!input) return;
    input.focus();
    // Set value via native setter
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, msg);
    // Trigger Angular model update
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    // Dispatch Enter key events sequence
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, charCode: 13, bubbles: true, cancelable: true }));
    input.dispatchEvent(new KeyboardEvent('keypress', { key: 'Enter', code: 'Enter', keyCode: 13, charCode: 13, bubbles: true, cancelable: true }));
    input.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', code: 'Enter', keyCode: 13, charCode: 13, bubbles: true, cancelable: true }));
  }, 'Quels projets ont des tâches en retard ce mois-ci ?');

  await wait(3000);
  let inputVal = await p.evaluate(() => document.querySelector('input.chat-input')?.value || '');
  console.log('After Enter events, input val:', inputVal ? 'still has value' : 'CLEARED');
  console.log('API calls so far:', apiCalls.slice(-5));
  await p.screenshot({ path: path.join(SHOTS, 'ai_chat_enter_method.png') });

  if (inputVal !== '') {
    // Method 2: Use page.focus + page.keyboard.press
    await p.evaluate(() => document.querySelector('input.chat-input')?.focus());
    await wait(200);
    await p.keyboard.press('Enter');
    await wait(3000);
    inputVal = await p.evaluate(() => document.querySelector('input.chat-input')?.value || '');
    console.log('After page.keyboard.press Enter, input val:', inputVal ? 'still has value' : 'CLEARED');
    console.log('API calls:', apiCalls.slice(-5));
  }

  if (inputVal !== '') {
    // Method 3: dispatchEvent on form (if form submit)
    await p.evaluate((msg) => {
      const input = document.querySelector('input.chat-input');
      if (!input) return;
      // Re-set value
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, msg);
      input.dispatchEvent(new Event('input', { bubbles: true }));
      // Try to find and submit the form
      const form = input.closest('form');
      if (form) {
        form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
        return 'form submit';
      }
      // Try ng-submit or custom submit
      const chatWindow = input.closest('[class*="chat-window"], [class*="ai-chat"]');
      if (chatWindow) {
        // Find the send button by mat-icon content
        const allBtns = chatWindow.querySelectorAll('button');
        for (const btn of allBtns) {
          if (btn.textContent.trim() === 'send') {
            btn.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
            return 'chat-window send clicked';
          }
        }
      }
      return null;
    }, 'Quels projets ont des tâches en retard ce mois-ci ?');
    await wait(3000);
    inputVal = await p.evaluate(() => document.querySelector('input.chat-input')?.value || '');
    console.log('After form submit / send click, input val:', inputVal ? 'still has value' : 'CLEARED');
    console.log('API calls:', apiCalls.slice(-5));
  }

  // Wait for any response
  await wait(15000);
  console.log('Final API calls:', JSON.stringify(apiCalls, null, 2));

  const finalWrapper = await p.evaluate(() => {
    const w = document.querySelector('.ai-chat-wrapper');
    return { len: w?.textContent?.length, text: w?.textContent?.trim()?.substring(0, 400) };
  });
  console.log('Final wrapper:', finalWrapper);

  await p.screenshot({ path: path.join(SHOTS, 'ai_chat_final_attempt.png') });
  console.log('✓ ai_chat_final_attempt.png');

  await browser.close();
})();
