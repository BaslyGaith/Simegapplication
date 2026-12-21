const puppeteer = require('puppeteer');
const path = require('path');

(async () => {
  const browser = await puppeteer.launch({headless:true, args:['--no-sandbox','--window-size=1440,900']});
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  await page.setViewport({width:1440,height:900});

  await page.goto('http://localhost:4200/login', {waitUntil:'networkidle2',timeout:15000});
  await page.waitForSelector('input[type="email"]');
  await page.click('input[type="email"]',{clickCount:3});
  await page.type('input[type="email"]','kmazhoudi@vermeg.com',{delay:25});
  await page.click('input[type="password"]',{clickCount:3});
  await page.type('input[type="password"]','Simeg@2025!',{delay:25});
  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button')).find(b => b.type==='submit' || b.textContent.includes('Sign In'));
    if(btn) btn.click();
  });
  await new Promise(r=>setTimeout(r,4000));
  console.log('Login URL:', page.url());

  await page.goto('http://localhost:4200/Project/1', {waitUntil:'networkidle2',timeout:12000});
  await new Promise(r=>setTimeout(r,3000));

  const clicked = await page.evaluate(() => {
    const card = document.querySelector('.task-card-modern');
    if(card) { card.click(); return true; }
    return false;
  });
  console.log('Task card clicked:', clicked);
  await new Promise(r=>setTimeout(r,3000));
  console.log('Task URL:', page.url());

  await page.screenshot({path: path.join(__dirname, 'screenshots', 'task_detail_subtasks.png')});
  console.log('Done: task_detail_subtasks.png');

  await ctx.close();
  await browser.close();
})();
