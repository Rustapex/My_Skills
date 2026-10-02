const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

async function generateThumbnail(patternId) {
  const baseDir = path.join(__dirname, '..');
  const htmlPath = path.join(baseDir, 'patterns/examples', `${patternId}.html`);
  const thumbPath = path.join(baseDir, 'patterns/thumbnails', `${patternId}.png`);

  if (!fs.existsSync(htmlPath)) {
    console.error(`Error: ${htmlPath} not found`);
    process.exit(1);
  }

  console.log(`Generating thumbnail for: ${patternId}`);

  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setViewportSize({ width: 720, height: 405 });

  await page.goto(`file://${htmlPath}`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => document.fonts.ready);
  await page.waitForTimeout(2000);

  await page.screenshot({ path: thumbPath, type: 'png' });
  await browser.close();

  console.log(`✓ Thumbnail saved: ${thumbPath}`);
}

const patternId = process.argv[2];
if (!patternId) {
  console.log('Usage: node generate-thumbnail.js <pattern-id>');
  console.log('Example: node generate-thumbnail.js 2x2-icon-list');
  process.exit(1);
}

generateThumbnail(patternId).catch(console.error);
