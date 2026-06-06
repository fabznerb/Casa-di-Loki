import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const screenshotDir = path.join(__dirname, 'temporary screenshots');

// Ensure directory exists
if (!fs.existsSync(screenshotDir)) {
  fs.mkdirSync(screenshotDir, { recursive: true });
}

// Parse args: node screenshot.mjs <url> [label]
const url = process.argv[2] || 'http://localhost:4321';
const label = process.argv[3] || '';

// Auto-increment filename
const existingFiles = fs.readdirSync(screenshotDir).filter(f => f.endsWith('.png'));
const numbers = existingFiles
  .map(f => parseInt(f.match(/^screenshot-(\d+)/)?.[1] || '0'))
  .filter(n => !isNaN(n));
const nextN = numbers.length > 0 ? Math.max(...numbers) + 1 : 1;
const filename = label
  ? `screenshot-${nextN}-${label}.png`
  : `screenshot-${nextN}.png`;
const outputPath = path.join(screenshotDir, filename);

const browser = await puppeteer.launch({
  headless: true,
  args: ['--no-sandbox', '--disable-setuid-sandbox'],
});

const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });
await page.goto(url, { waitUntil: 'networkidle0', timeout: 30000 });

// Small pause for animations to settle
await new Promise(r => setTimeout(r, 600));

await page.screenshot({ path: outputPath, fullPage: false });
await browser.close();

console.log(`Screenshot saved: ${outputPath}`);
