const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();

  page.on('console', msg => console.log('BROWSER CONSOLE:', msg.text()));
  page.on('pageerror', error => console.log('BROWSER ERROR:', error.message));

  console.log('Navigating to http://localhost:4000/marketplace/products ...');
  await page.goto('http://localhost:4000/marketplace/products', { waitUntil: 'networkidle0' });

  const title = await page.title();
  console.log('Page Title:', title);

  const bodyHTML = await page.evaluate(() => document.body.innerHTML);
  console.log('Body HTML length:', bodyHTML.length);
  if (bodyHTML.length < 500) {
    console.log('Body HTML:\n', bodyHTML);
  }

  await browser.close();
})();
