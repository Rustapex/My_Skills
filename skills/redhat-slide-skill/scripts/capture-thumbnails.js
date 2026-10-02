const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const patterns = [
  'tech-stack-grid',
  '3-column-numbered',
  '3-column-icon-cards',
  '3-column-info-cards',
  'split-title-usecases',
  'ai-readiness-5cards',
  'icon-title-with-3benefits',
  'timeline',
  'timeline-cascade',
  '4phase-roadmap',
  '3week-timeline-table',
  '3week-schedule-table',
  'process-flow',
  'matrix-2x2',
  'priority-matrix-with-list',
  'comparison',
  'hierarchy'
];

async function captureScreenshots() {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 720, height: 405 }
  });
  const page = await context.newPage();

  const baseDir = path.join(__dirname, '../patterns/examples');
  const outputDir = path.join(__dirname, '../patterns/thumbnails');

  // Ensure output directory exists
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  for (const pattern of patterns) {
    const filePath = path.join(baseDir, `${pattern}.html`);
    const fileUrl = `file://${filePath}`;

    console.log(`Capturing: ${pattern}`);

    await page.goto(fileUrl, { waitUntil: 'networkidle' });

    // Wait for fonts to fully load
    await page.waitForFunction(() => document.fonts.ready);

    // Additional wait for rendering
    await page.waitForTimeout(2000);

    await page.screenshot({
      path: path.join(outputDir, `${pattern}.png`),
      type: 'png'
    });

    console.log(`  Done: ${pattern}.png`);
  }

  await browser.close();
  console.log('\nAll screenshots captured!');
}

captureScreenshots().catch(console.error);
