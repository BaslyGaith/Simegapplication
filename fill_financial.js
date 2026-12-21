/**
 * fill_financial.js — Fill financial data via Angular component + take screenshots
 */
const puppeteer = require('puppeteer');
const path = require('path');
const SHOTS = path.join(__dirname, 'screenshots');
const BASE = 'http://localhost:4200';
const wait = ms => new Promise(r => setTimeout(r, ms));

const ILABIDI = { email: 'ilabidi@vermeg.com', pass: 'Simeg@2025!' };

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

(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900']
  });
  const ctx = await browser.createBrowserContext();
  const p = await ctx.newPage();
  await p.setViewport({ width: 1440, height: 900 });
  p.on('dialog', async d => { try { await d.accept(); } catch(e){} });

  await login(p, ILABIDI.email, ILABIDI.pass);
  await p.goto(BASE + '/Financials', { waitUntil: 'domcontentloaded', timeout: 20000 });
  await wait(3000);

  // Select project "Support Chronos" (ilabidi has access)
  await p.evaluate(() => { document.querySelector('mat-select')?.click(); });
  await wait(800);
  const opts = await p.evaluate(() =>
    Array.from(document.querySelectorAll('mat-option')).map(o => o.textContent.trim())
  );
  console.log('Projects:', opts);

  // Pick first real project
  const projectName = opts.find(o => o !== 'Select a Project...');
  if (projectName) {
    await p.evaluate((name) => {
      const opt = Array.from(document.querySelectorAll('mat-option')).find(o => o.textContent.trim() === name);
      if (opt) opt.click();
    }, projectName);
    await wait(2500);
    console.log('Selected:', projectName);
  }

  // Check what tasks are loaded in the component
  const compInfo = await p.evaluate(() => {
    const el = document.querySelector('app-financials');
    if (!el || !window.ng) return null;
    const comp = window.ng.getComponent(el);
    if (!comp) return null;
    return {
      taskCount: comp.tasks?.length || 0,
      selectedProject: comp.selectedProject,
      tasks: comp.tasks?.map(t => ({ id: t.id, nom: t.nom, dailyRate: t.dailyRate, pricingModel: t.pricingModel }))
    };
  });
  console.log('Component tasks:', compInfo?.taskCount, compInfo?.tasks?.slice(0,3));

  if (compInfo && compInfo.taskCount > 0) {
    // Set financial data via component
    const result = await p.evaluate(() => {
      const el = document.querySelector('app-financials');
      const comp = window.ng.getComponent(el);
      if (!comp || !comp.tasks) return 'no tasks';

      const rates = [800, 650, 900, 750, 1000, 550, 850, 700];
      comp.tasks.forEach((task, i) => {
        task.pricingModel = 'TIME_AND_MATERIAL';
        task.billable = i % 3 !== 2; // most billable
        task.dailyRate = rates[i % rates.length];
      });
      window.ng.applyChanges(comp);
      return { count: comp.tasks.length, firstTask: comp.tasks[0] };
    });
    console.log('Set financial data:', result);
    await wait(1000);

    // Save each task
    const saveResult = await p.evaluate(() => {
      const el = document.querySelector('app-financials');
      const comp = window.ng.getComponent(el);
      if (!comp || !comp.tasks) return 0;
      let saved = 0;
      // Call saveTask for each
      comp.tasks.forEach(task => {
        try {
          comp.saveTask(task);
          saved++;
        } catch(e) {}
      });
      return saved;
    });
    console.log('Saved tasks:', saveResult);
    await wait(3000);

    // Screenshot with data
    await p.screenshot({ path: path.join(SHOTS, 'financial_management.png') });
    console.log('✓ financial_management.png');

    // Screenshot showing export button
    const exportVisible = await p.evaluate(() => {
      const btn = document.querySelector('.btn-export, button[class*="export"]');
      if (btn) btn.scrollIntoView({ behavior: 'instant', block: 'center' });
      return !!btn;
    });
    await wait(300);
    await p.screenshot({ path: path.join(SHOTS, 'financial_export_excel.png') });
    console.log('✓ financial_export_excel.png');

    // Check financials summary numbers
    const summary = await p.evaluate(() => {
      const el = document.querySelector('app-financials');
      const comp = window.ng?.getComponent(el);
      return {
        totalCost: comp?.totalCost,
        billable: comp?.billableTasksCount,
        taskCount: comp?.tasks?.length
      };
    });
    console.log('Summary:', summary);

  } else {
    // No tasks - just take screenshots of the UI
    await p.screenshot({ path: path.join(SHOTS, 'financial_management.png') });
    console.log('✓ financial_management.png (empty)');
  }

  // Also try with admin account for broader view
  await browser.close();

  // Second browser with admin
  const browser2 = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900']
  });
  const ctx2 = await browser2.createBrowserContext();
  const p2 = await ctx2.newPage();
  await p2.setViewport({ width: 1440, height: 900 });
  p2.on('dialog', async d => { try { await d.accept(); } catch(e){} });

  await login(p2, 'vermeghelp@gmail.com', 'vermeghelp@26');
  await p2.goto(BASE + '/Financials', { waitUntil: 'domcontentloaded', timeout: 20000 });
  await wait(3000);

  // Select Support IT Project
  await p2.evaluate(() => { document.querySelector('mat-select')?.click(); });
  await wait(800);
  await p2.evaluate(() => {
    const opt = Array.from(document.querySelectorAll('mat-option'))
      .find(o => o.textContent.trim() === 'Support IT Project');
    if (opt) opt.click();
  });
  await wait(2500);

  const adminCompInfo = await p2.evaluate(() => {
    const el = document.querySelector('app-financials');
    if (!el || !window.ng) return null;
    const comp = window.ng.getComponent(el);
    return { taskCount: comp?.tasks?.length || 0, totalCost: comp?.totalCost };
  });
  console.log('\nAdmin Support IT Project tasks:', adminCompInfo?.taskCount, 'totalCost:', adminCompInfo?.totalCost);

  if (adminCompInfo?.taskCount > 0) {
    // Set financial data
    await p2.evaluate(() => {
      const el = document.querySelector('app-financials');
      const comp = window.ng.getComponent(el);
      const rates = [800, 650, 900, 750, 1000];
      comp.tasks.forEach((task, i) => {
        task.pricingModel = 'TIME_AND_MATERIAL';
        task.billable = true;
        task.dailyRate = rates[i % rates.length];
      });
      window.ng.applyChanges(comp);
      comp.tasks.forEach(task => { try { comp.saveTask(task); } catch(e) {} });
    });
    await wait(3000);
  }

  // Take final screenshots with whichever project has data
  await p2.screenshot({ path: path.join(SHOTS, 'financial_management.png') });
  console.log('✓ financial_management.png (admin)');

  await p2.screenshot({ path: path.join(SHOTS, 'financial_export_excel.png') });
  console.log('✓ financial_export_excel.png (admin)');

  await browser2.close();
  console.log('\n✅ Done!');
})();
