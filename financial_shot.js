const puppeteer = require('puppeteer');
const path = require('path');
const SHOTS = path.join(__dirname, 'screenshots');
const BASE = 'http://localhost:4200';
const wait = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900']
  });
  const p = await browser.newPage();
  await p.setViewport({ width: 1440, height: 900 });
  p.on('dialog', async d => { try { await d.accept(); } catch(e){} });

  // Login as ilabidi (has 25-task project Support Chronos)
  await p.goto(BASE + '/login', { waitUntil: 'networkidle2', timeout: 20000 });
  await p.waitForSelector('input[type="email"]');
  await p.click('input[type="email"]', { clickCount: 3 });
  await p.type('input[type="email"]', 'ilabidi@vermeg.com', { delay: 25 });
  await p.click('input[type="password"]', { clickCount: 3 });
  await p.type('input[type="password"]', 'Simeg@2025!', { delay: 25 });
  await p.evaluate(() => {
    Array.from(document.querySelectorAll('button')).find(b => b.type === 'submit' || /sign in|connexion/i.test(b.textContent))?.click();
  });
  await wait(5000);

  await p.goto(BASE + '/Financials', { waitUntil: 'domcontentloaded', timeout: 20000 });
  await wait(3000);

  // Select Support Chronos
  await p.evaluate(() => { document.querySelector('mat-select')?.click(); });
  await wait(800);
  await p.evaluate(() => {
    const opt = Array.from(document.querySelectorAll('mat-option')).find(o => /chronos/i.test(o.textContent));
    if (opt) opt.click();
  });
  await wait(3000);

  // Check data
  const info = await p.evaluate(() => {
    const el = document.querySelector('app-financials');
    const comp = window.ng?.getComponent(el);
    return {
      tasks: comp?.tasks?.length,
      billable: comp?.billableTasksCount,
      totalCost: comp?.totalCost,
      completion: comp?.completionPercentage
    };
  });
  console.log('Financial data:', info);

  // Screenshot: Financial Management with data
  await wait(500);
  await p.screenshot({ path: path.join(SHOTS, 'financial_management.png') });
  console.log('✓ financial_management.png');

  // Scroll down slightly to show more tasks in the table
  await p.evaluate(() => window.scrollBy(0, 100));
  await wait(300);

  // Screenshot: Financial with Export button
  await p.screenshot({ path: path.join(SHOTS, 'financial_export_excel.png') });
  console.log('✓ financial_export_excel.png');

  // Full page screenshot
  await p.screenshot({ path: path.join(SHOTS, 'financial_detail.png'), fullPage: false });
  console.log('✓ financial_detail.png');

  await browser.close();
  console.log('Done!');
})();
