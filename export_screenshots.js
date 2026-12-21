/**
 * export_screenshots.js — Capture export features with real data
 */
const puppeteer = require('puppeteer');
const path = require('path');
const SHOTS = path.join(__dirname, 'screenshots');
const BASE = 'http://localhost:4200';
const API = 'http://localhost:8082';

const ADMIN = { email: 'vermeghelp@gmail.com', pass: 'vermeghelp@26' };
const MANAGER = { email: 'kmazhoudi@vermeg.com', pass: 'Simeg@2025!' };
const ILABIDI = { email: 'ilabidi@vermeg.com', pass: 'Simeg@2025!' };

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
  console.log('  Logged in as:', email, '→', page.url());
}

async function shot(page, filename, extraWait = 1000) {
  await wait(extraWait);
  await page.screenshot({ path: path.join(SHOTS, filename) });
  console.log('  ✓', filename);
}

async function go(page, url, extraWait = 2500) {
  await page.goto(BASE + url, { waitUntil: 'domcontentloaded', timeout: 20000 });
  await wait(extraWait);
}

(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900']
  });

  // ── [1] Financial Export — find project with most tasks ──────────────────
  console.log('\n[1] Financial Export with real data');
  {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: 1440, height: 900 });
    p.on('dialog', async d => { try { await d.accept(); } catch(e){} });
    await login(p, ADMIN.email, ADMIN.pass);
    await go(p, '/Financials', 3000);

    // Check what projects are available in the select
    const projectOptions = await p.evaluate(() => {
      const sel = document.querySelector('mat-select, select');
      if (!sel) {
        // Check for project dropdown options text
        const items = document.querySelectorAll('mat-option, option');
        return Array.from(items).map(o => ({ text: o.textContent.trim(), val: o.value || o.getAttribute('ng-reflect-value') }));
      }
      return [];
    });
    console.log('  Project options:', projectOptions.slice(0,5));

    // Get page text to see what's displayed
    const pageInfo = await p.evaluate(() => ({
      text: document.body.textContent.trim().substring(0, 300),
      hasExport: !!Array.from(document.querySelectorAll('button')).find(b => /export/i.test(b.textContent))
    }));
    console.log('  Page info:', pageInfo);

    await shot(p, 'financial_management.png', 500);

    // Try opening the mat-select to see all projects
    await p.evaluate(() => {
      const trigger = document.querySelector('mat-select .mat-mdc-select-trigger, mat-select');
      if (trigger) trigger.click();
    });
    await wait(1000);

    const options = await p.evaluate(() => {
      return Array.from(document.querySelectorAll('mat-option, .mat-option'))
        .map(o => o.textContent.trim()).filter(t => t);
    });
    console.log('  All projects:', options);

    // Click first real project
    if (options.length > 0) {
      await p.evaluate((projectName) => {
        const opt = Array.from(document.querySelectorAll('mat-option, .mat-option'))
          .find(o => o.textContent.trim() === projectName);
        if (opt) opt.click();
      }, options[0]);
      await wait(2000);
    }

    // Get financial details
    const financialData = await p.evaluate(() => {
      const totalCost = document.querySelector('[class*="total-cost"], .total-cost')?.textContent?.trim() || '';
      const bills = document.querySelectorAll('table tr, .task-row');
      return {
        totalCost,
        taskCount: bills.length,
        bodyText: document.body.textContent.substring(0, 500)
      };
    });
    console.log('  Financial data:', financialData);

    // Find and click the export button
    const exportClicked = await p.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button'))
        .find(b => /export/i.test(b.textContent));
      if (btn) {
        // Don't actually download — just scroll it into view for screenshot
        btn.scrollIntoView({ behavior: 'instant', block: 'center' });
        return btn.textContent.trim();
      }
      return null;
    });
    console.log('  Export button:', exportClicked);

    await shot(p, 'financial_export_excel.png', 500);

    // Try to get the full financial page with detail
    await go(p, '/Financials', 2000);

    // Try to open the project select again
    const matSelectExists = await p.evaluate(() => !!document.querySelector('mat-select'));
    if (matSelectExists) {
      await p.evaluate(() => {
        const sel = document.querySelector('mat-select');
        sel?.click();
      });
      await wait(1000);

      // Click first option
      await p.evaluate(() => {
        const opts = document.querySelectorAll('mat-option');
        if (opts.length > 0) opts[0].click();
      });
      await wait(2500);
    }

    await shot(p, 'financial_detail.png', 500);
    await ctx.close();
  }

  // ── [2] Financial — Use ilabidi (has Project 4 data) ─────────────────────
  console.log('\n[2] Financial with ilabidi (Transverse Application project)');
  {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: 1440, height: 900 });
    p.on('dialog', async d => { try { await d.accept(); } catch(e){} });
    await login(p, ILABIDI.email, ILABIDI.pass);
    await go(p, '/Financials', 3000);

    const financInfo = await p.evaluate(() => {
      const sel = document.querySelector('mat-select');
      return {
        hasSel: !!sel,
        bodySnip: document.body.textContent.trim().substring(0, 400)
      };
    });
    console.log('  Financial page:', financInfo.bodySnip.substring(0, 200));

    // Open project select
    await p.evaluate(() => { document.querySelector('mat-select')?.click(); });
    await wait(800);
    const opts = await p.evaluate(() =>
      Array.from(document.querySelectorAll('mat-option')).map(o => o.textContent.trim())
    );
    console.log('  Projects for ilabidi:', opts);

    if (opts.length > 0) {
      await p.evaluate((name) => {
        const opt = Array.from(document.querySelectorAll('mat-option')).find(o => o.textContent.trim() === name);
        if (opt) opt.click();
      }, opts[0]);
      await wait(2500);

      const finData = await p.evaluate(() => {
        const rows = document.querySelectorAll('table tr, .financial-row, [class*="task-row"]');
        const cost = document.body.textContent.match(/\$[\d,.]+|\d+[,.]\d+ TND|Total Cost[:\s]+[\d,.]+/i)?.[0] || '';
        return { rowCount: rows.length, cost, text: document.body.textContent.substring(0,300) };
      });
      console.log('  Financial detail rows:', finData.rowCount, 'cost:', finData.cost);

      await shot(p, 'financial_export_excel.png', 500);
    }

    await ctx.close();
  }

  // ── [3] Leave Export — Admin has all leave data ───────────────────────────
  console.log('\n[3] Leave Export with admin (all leave requests)');
  {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: 1440, height: 900 });
    p.on('dialog', async d => { try { await d.accept(); } catch(e){} });
    await login(p, ADMIN.email, ADMIN.pass);
    await go(p, '/Leave', 3000);

    // Check for leave data
    const leaveInfo = await p.evaluate(() => {
      const cards = document.querySelectorAll('.leave-card, .approval-card, tr, [class*="leave"]');
      const exportBtns = Array.from(document.querySelectorAll('button')).filter(b => /export/i.test(b.textContent));
      return {
        cardCount: cards.length,
        exportBtns: exportBtns.map(b => b.textContent.trim()),
        tabs: Array.from(document.querySelectorAll('[role="tab"], button.tab')).map(t => t.textContent.trim()),
        bodyText: document.body.textContent.substring(0, 300)
      };
    });
    console.log('  Leave info:', leaveInfo);

    await shot(p, 'leave_management.png', 300);

    // Click History tab to show past leaves
    await p.evaluate(() => {
      const histTab = Array.from(document.querySelectorAll('[role="tab"], button'))
        .find(t => /history|historique|all request|toutes/i.test(t.textContent));
      if (histTab) histTab.click();
    });
    await wait(2000);
    await shot(p, 'leave_all_requests.png', 300);

    // Click Export button
    await p.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button'))
        .find(b => /export/i.test(b.textContent));
      if (btn) btn.scrollIntoView({ behavior: 'instant', block: 'center' });
    });
    await wait(300);
    await shot(p, 'leave_export.png', 200);

    await ctx.close();
  }

  // ── [4] Performance Export — use admin to show completed evaluations ──────
  console.log('\n[4] Performance Export with data');
  {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: 1440, height: 900 });
    p.on('dialog', async d => { try { await d.accept(); } catch(e){} });
    await login(p, ADMIN.email, ADMIN.pass);
    await go(p, '/Performance', 3000);

    const perfInfo = await p.evaluate(() => {
      const exportBtns = Array.from(document.querySelectorAll('button')).filter(b => /export/i.test(b.textContent));
      return {
        exportBtns: exportBtns.map(b => b.textContent.trim()),
        tabs: Array.from(document.querySelectorAll('[role="tab"], button.tab')).map(t => t.textContent.trim()),
        text: document.body.textContent.substring(0,400)
      };
    });
    console.log('  Perf info:', perfInfo);

    // Try History tab
    await p.evaluate(() => {
      const t = Array.from(document.querySelectorAll('[role="tab"], button'))
        .find(t => /history|historique|past|passé/i.test(t.textContent));
      if (t) t.click();
    });
    await wait(2000);

    await shot(p, 'performance_history.png', 300);

    // Also try the export button
    const exportBtnExists = await p.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => /export/i.test(b.textContent));
      if (btn) btn.scrollIntoView({ behavior: 'instant', block: 'center' });
      return !!btn;
    });

    if (exportBtnExists) {
      await shot(p, 'performance_export.png', 200);
    } else {
      // Go to the performance campaigns view
      await go(p, '/Performance', 2000);
      await shot(p, 'performance_export.png', 300);
    }

    await ctx.close();
  }

  // ── [5] Calendar Export panel (admin role has export panel) ───────────────
  console.log('\n[5] Calendar Export Panel (admin)');
  {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: 1440, height: 900 });
    p.on('dialog', async d => { try { await d.accept(); } catch(e){} });
    await login(p, ADMIN.email, ADMIN.pass);
    await go(p, '/Calendar', 3000);

    const calInfo = await p.evaluate(() => {
      const exportBtns = Array.from(document.querySelectorAll('button')).filter(b => /export|Export/i.test(b.textContent));
      return {
        exportBtns: exportBtns.map(b => b.textContent.trim()),
        bodyText: document.body.textContent.substring(0, 300)
      };
    });
    console.log('  Calendar info:', calInfo);

    await shot(p, 'calendar_page.png', 300);

    // Look for Export button
    await p.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button'))
        .find(b => /export/i.test(b.textContent));
      if (btn) btn.click();
    });
    await wait(1500);

    // Check if export panel opened
    const exportPanelInfo = await p.evaluate(() => {
      const panel = document.querySelector('[class*="export"], .export-panel, mat-dialog-container');
      return {
        panelExists: !!panel,
        panelText: panel?.textContent?.trim()?.substring(0, 200) || '',
        bodyHtml: document.body.innerHTML.substring(0, 500)
      };
    });
    console.log('  Export panel:', exportPanelInfo.panelExists, exportPanelInfo.panelText.substring(0,100));

    await shot(p, 'calendar_export_panel.png', 300);
    await ctx.close();
  }

  // ── [6] Gantt Export CSV — ilabidi with Project 4 ────────────────────────
  console.log('\n[6] Gantt Export CSV with data');
  {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: 1440, height: 900 });
    p.on('dialog', async d => { try { await d.accept(); } catch(e){} });
    await login(p, ILABIDI.email, ILABIDI.pass);
    await go(p, '/Project/4', 3000);

    // Click Gantt tab
    await p.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const ganttBtn = btns.find(b => /gantt/i.test(b.textContent));
      if (ganttBtn) ganttBtn.click();
    });
    await wait(2000);

    // Select December 2025
    await p.evaluate(() => {
      const sel = document.querySelector('select.filter-select');
      if (sel) {
        sel.value = '11';
        sel.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await wait(1500);

    const ganttInfo = await p.evaluate(() => {
      const rows = document.querySelectorAll('.gantt-row, [class*="gantt-task"]');
      const exportBtn = Array.from(document.querySelectorAll('button')).find(b => /export/i.test(b.textContent));
      return { rows: rows.length, hasExport: !!exportBtn, exportText: exportBtn?.textContent?.trim() };
    });
    console.log('  Gantt:', ganttInfo);

    // Scroll export button into view
    await p.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => /export/i.test(b.textContent));
      if (btn) btn.scrollIntoView({ behavior: 'instant', block: 'center' });
    });
    await wait(300);
    await shot(p, 'gantt_export_csv.png', 200);
    await ctx.close();
  }

  // ── [7] HR Management Export ─────────────────────────────────────────────
  console.log('\n[7] HR Management with admin exports');
  {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setViewport({ width: 1440, height: 900 });
    p.on('dialog', async d => { try { await d.accept(); } catch(e){} });
    await login(p, ADMIN.email, ADMIN.pass);
    await go(p, '/HRManagement', 3000);

    const hrInfo = await p.evaluate(() => {
      const exportBtns = Array.from(document.querySelectorAll('button')).filter(b => /export/i.test(b.textContent));
      return {
        exportBtns: exportBtns.map(b => b.textContent.trim()),
        text: document.body.textContent.substring(0, 300)
      };
    });
    console.log('  HR info:', hrInfo);
    await shot(p, 'hr_administration.png', 300);

    await ctx.close();
  }

  await browser.close();
  console.log('\n✅ Export screenshots done!');
})();
