/**
 * best_ai_chat.js — Best AI chat screenshot with rich simulated response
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

  // Login
  await p.goto(BASE + '/login', { waitUntil: 'networkidle2', timeout: 20000 });
  await p.waitForSelector('input[type="email"]', { timeout: 10000 });
  await p.click('input[type="email"]', { clickCount: 3 });
  await p.type('input[type="email"]', MANAGER.email, { delay: 25 });
  await p.click('input[type="password"]', { clickCount: 3 });
  await p.type('input[type="password"]', MANAGER.pass, { delay: 25 });
  await p.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button')).find(b => b.type === 'submit' || /sign in|connexion/i.test(b.textContent.trim()));
    if (btn) btn.click();
  });
  await wait(5000);
  await p.goto(BASE + '/home', { waitUntil: 'domcontentloaded', timeout: 20000 });
  await wait(3000);

  // Open chat
  await p.evaluate(() => document.querySelector('button.chat-toggle-btn')?.click());
  await wait(2000);

  // Screenshot: AI chat open (clean, just welcome message)
  await p.screenshot({ path: path.join(SHOTS, 'ai_chat_open.png') });
  console.log('✓ ai_chat_open.png');

  // Ask about congé balance (gets rich simulated response with actual data)
  const sendResult = await p.evaluate((msg) => {
    const el = document.querySelector('app-ai-chat');
    const comp = window.ng?.getComponent(el);
    if (!comp) return 'no comp';
    comp.userInput = msg;
    window.ng.applyChanges(comp);
    comp.sendMessage();
    return { msgsBefore: comp.messages.length, userInput: comp.userInput };
  }, 'Quel est mon solde de congés annuels ?');
  console.log('Sent message:', sendResult);

  // Wait for response
  let gotResponse = false;
  for (let i = 0; i < 20; i++) {
    await wait(1500);
    const state = await p.evaluate(() => {
      const el = document.querySelector('app-ai-chat');
      const comp = window.ng?.getComponent(el);
      return {
        msgs: comp?.messages?.length || 0,
        isLoading: comp?.isLoading,
        lastMsg: comp?.messages?.[comp.messages.length - 1]?.content?.substring(0, 150) || ''
      };
    });
    console.log(`  Poll ${i+1}: msgs=${state.msgs} loading=${state.isLoading}`);
    if (state.msgs >= 3 && !state.isLoading) {
      gotResponse = true;
      console.log('  Response:', state.lastMsg);
      break;
    }
  }

  await wait(500);

  // Capture full page screenshot with chat
  await p.screenshot({ path: path.join(SHOTS, 'ai_chat_response.png') });
  console.log('✓ ai_chat_response.png');

  // Capture just the chat panel by clipping
  const chatRect = await p.evaluate(() => {
    const wrapper = document.querySelector('.ai-chat-wrapper');
    if (!wrapper) return null;
    const r = wrapper.getBoundingClientRect();
    return { x: Math.max(0, r.x - 10), y: Math.max(0, r.y - 10), width: r.width + 20, height: r.height + 20 };
  });
  if (chatRect && chatRect.width > 100) {
    await p.screenshot({
      path: path.join(SHOTS, 'simeg_ai_chat.png'),
      clip: chatRect
    });
    console.log('✓ simeg_ai_chat.png (clipped to chat panel)');
  } else {
    await p.screenshot({ path: path.join(SHOTS, 'simeg_ai_chat.png') });
    console.log('✓ simeg_ai_chat.png (full page fallback)');
  }

  // Also ask a second question and take a screenshot with fuller context
  await wait(1000);
  await p.evaluate((msg) => {
    const el = document.querySelector('app-ai-chat');
    const comp = window.ng?.getComponent(el);
    if (!comp) return;
    comp.userInput = msg;
    window.ng.applyChanges(comp);
    comp.sendMessage();
  }, 'Quels projets sont en cours dans mon équipe ?');

  let gotResponse2 = false;
  for (let i = 0; i < 15; i++) {
    await wait(1500);
    const state = await p.evaluate(() => {
      const el = document.querySelector('app-ai-chat');
      const comp = window.ng?.getComponent(el);
      return { msgs: comp?.messages?.length || 0, isLoading: comp?.isLoading };
    });
    if (state.msgs >= 5 && !state.isLoading) { gotResponse2 = true; break; }
  }

  await wait(500);

  // Final comprehensive screenshot
  await p.screenshot({ path: path.join(SHOTS, 'ai_chat_conversation.png') });
  console.log('✓ ai_chat_conversation.png');

  // Check final state
  const finalState = await p.evaluate(() => {
    const el = document.querySelector('app-ai-chat');
    const comp = window.ng?.getComponent(el);
    return {
      messages: comp?.messages?.map(m => ({ role: m.role, content: m.content.substring(0, 100) }))
    };
  });
  console.log('\nFinal messages:');
  finalState?.messages?.forEach((m, i) => console.log(`  [${i}] ${m.role}: ${m.content}`));

  await browser.close();
  console.log('\nDone!');
})();
