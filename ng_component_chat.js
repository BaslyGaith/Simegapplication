/**
 * ng_component_chat.js — Access Angular component directly via ng.getComponent()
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

  // Capture console
  p.on('console', msg => {
    if (msg.type() === 'error') console.log('[err]', msg.text().substring(0, 150));
    if (msg.text().includes('AI') || msg.text().includes('chat') || msg.text().includes('groq')) {
      console.log('[console]', msg.text().substring(0, 200));
    }
  });

  // Capture ALL API calls
  const apiCalls = [];
  await p.setRequestInterception(true);
  p.on('request', req => {
    const url = req.url();
    if (url.includes('8082')) {
      const body = req.postData();
      apiCalls.push({ m: req.method(), u: url.replace('http://localhost:8082', ''), b: body?.substring(0, 100) });
      console.log('[req]', req.method(), url.replace('http://localhost:8082', ''));
    }
    req.continue();
  });
  p.on('response', async res => {
    const url = res.url();
    if (url.includes('8082') && (url.includes('chat') || url.includes('AI') || url.includes('groq'))) {
      const body = await res.text().catch(() => '');
      console.log('[res]', res.status(), url.replace('http://localhost:8082', ''), body.substring(0, 300));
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
  apiCalls.length = 0;

  // Open chat toggle
  await p.evaluate(() => document.querySelector('button.chat-toggle-btn')?.click());
  await wait(2000);

  // Check if ng global is available
  const ngInfo = await p.evaluate(() => {
    const el = document.querySelector('app-ai-chat');
    return {
      hasNg: typeof window.ng !== 'undefined',
      hasEl: !!el,
      elTag: el?.tagName,
      // Try ng.getComponent
      compInfo: (() => {
        try {
          if (!window.ng || !el) return 'no ng or el';
          const comp = window.ng.getComponent(el);
          if (!comp) return 'getComponent returned null';
          return {
            hasUserInput: 'userInput' in comp,
            hasSendMessage: typeof comp.sendMessage === 'function',
            isOpen: comp.isOpen,
            isLoading: comp.isLoading,
            currentUserInput: comp.userInput
          };
        } catch(e) {
          return 'error: ' + e.message;
        }
      })()
    };
  });
  console.log('ng info:', JSON.stringify(ngInfo, null, 2));

  if (ngInfo.compInfo && typeof ngInfo.compInfo === 'object' && ngInfo.compInfo.hasSendMessage) {
    console.log('✓ Angular component accessible via ng.getComponent()');

    // Set userInput and call sendMessage via Angular component
    const sendResult = await p.evaluate((msg) => {
      const el = document.querySelector('app-ai-chat');
      const comp = window.ng.getComponent(el);
      comp.userInput = msg;
      // Trigger change detection
      window.ng.applyChanges(comp);
      // Call sendMessage
      comp.sendMessage();
      return { userInputAfter: comp.userInput, isLoading: comp.isLoading, isRetrieving: comp.isRetrieving };
    }, 'Quels projets ont des tâches en retard ce mois-ci ?');
    console.log('Send result:', sendResult);

    // Take "typed" screenshot first
    await wait(500);
    await p.screenshot({ path: path.join(SHOTS, 'ai_chat_typed.png') });
    console.log('✓ ai_chat_typed.png');

    // Wait for response (up to 45s)
    console.log('Waiting for AI response...');
    let gotResponse = false;
    for (let i = 0; i < 30; i++) {
      await wait(1500);
      const state = await p.evaluate(() => {
        const el = document.querySelector('app-ai-chat');
        const comp = window.ng?.getComponent(el);
        const wrapper = document.querySelector('.ai-chat-wrapper');
        const text = wrapper?.textContent?.trim() || '';
        return {
          msgCount: comp?.messages?.length || 0,
          isLoading: comp?.isLoading,
          isRetrieving: comp?.isRetrieving,
          wrapperLen: text.length,
          lastMsg: comp?.messages?.[comp.messages.length - 1]?.content?.substring(0, 200) || ''
        };
      });
      console.log(`  Poll ${i+1}: msgs=${state.msgCount} loading=${state.isLoading} len=${state.wrapperLen}`);
      if (state.msgCount > 2 && !state.isLoading) {
        gotResponse = true;
        console.log('  AI response:', state.lastMsg);
        break;
      }
      if (i === 3) {
        await p.screenshot({ path: path.join(SHOTS, 'ai_chat_loading.png') });
        console.log('✓ ai_chat_loading.png');
      }
    }

    await wait(500);
    await p.screenshot({ path: path.join(SHOTS, 'ai_chat_response.png') });
    console.log('✓ ai_chat_response.png');

    if (gotResponse) {
      await p.screenshot({ path: path.join(SHOTS, 'simeg_ai_chat.png') });
      console.log('✓ simeg_ai_chat.png');
    }

    console.log('\nGot response:', gotResponse);
    console.log('API calls:', JSON.stringify(apiCalls.slice(-5)));
  } else {
    console.log('✗ Cannot access Angular component. Trying fallback...');
    // Fallback: use page.focus + real keyboard typing + Enter
    const inputHandle = await p.$('input[placeholder*="question"]');
    if (inputHandle) {
      await inputHandle.click({ clickCount: 3 });
      await inputHandle.type('Quels projets ont des tâches en retard ce mois-ci ?', { delay: 30 });
      await wait(300);
      await p.screenshot({ path: path.join(SHOTS, 'ai_chat_typed.png') });
      await inputHandle.press('Enter');
      console.log('Used real keyboard input + Enter');
    } else {
      console.log('Input not found by placeholder');
      // Try clicking the input area and typing
      await p.mouse.click(700, 850);
      await wait(200);
      await p.keyboard.type('Quels projets ont des tâches en retard ce mois-ci ?', { delay: 30 });
      await wait(300);
      await p.keyboard.press('Enter');
    }

    await wait(15000);
    await p.screenshot({ path: path.join(SHOTS, 'ai_chat_response.png') });
    console.log('✓ ai_chat_response.png (fallback)');
  }

  // Final state
  const finalContent = await p.evaluate(() => {
    const el = document.querySelector('app-ai-chat');
    const comp = window.ng?.getComponent(el);
    return {
      messages: comp?.messages?.map(m => ({ role: m.role, content: m.content.substring(0, 100) })),
      wrapperText: document.querySelector('.ai-chat-wrapper')?.textContent?.trim()?.substring(0, 400)
    };
  });
  console.log('\nFinal messages:', JSON.stringify(finalContent?.messages?.slice(-3)));
  console.log('API calls total:', apiCalls.length);

  await browser.close();
})();
