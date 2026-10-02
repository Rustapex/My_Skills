const puppeteer = require("puppeteer");
const PptxGenJS = require("pptxgenjs");
const fs = require("fs");
const path = require("path");

const HTML_DIR = path.join(__dirname, "output/html");
const OUTPUT_PATH = path.join(__dirname, "output/redhat-ai-assessment.pptx");

const SLIDE_WIDTH_PT = 720;
const SLIDE_HEIGHT_PT = 405;
const SLIDE_WIDTH_INCH = SLIDE_WIDTH_PT / 72;
const SLIDE_HEIGHT_INCH = SLIDE_HEIGHT_PT / 72;

async function getHtmlFiles() {
  const files = fs.readdirSync(HTML_DIR)
    .filter(f => f.endsWith(".html") && f.startsWith("slide"))
    .sort((a, b) => {
      const numA = parseInt(a.match(/slide(\d+)/)?.[1] || "0");
      const numB = parseInt(b.match(/slide(\d+)/)?.[1] || "0");
      return numA - numB;
    });
  return files.map(f => path.join(HTML_DIR, f));
}

async function captureScreenshot(browser, htmlPath) {
  const page = await browser.newPage();

  await page.setViewport({
    width: Math.round(SLIDE_WIDTH_PT * 2),
    height: Math.round(SLIDE_HEIGHT_PT * 2),
    deviceScaleFactor: 2
  });

  await page.goto(`file://${htmlPath}`, { waitUntil: "networkidle0" });

  await page.evaluate(() => document.fonts.ready);
  await new Promise(resolve => setTimeout(resolve, 500));

  const screenshot = await page.screenshot({
    type: "png",
    fullPage: false,
    clip: {
      x: 0,
      y: 0,
      width: Math.round(SLIDE_WIDTH_PT * 2),
      height: Math.round(SLIDE_HEIGHT_PT * 2)
    }
  });

  await page.close();
  return screenshot;
}

async function main() {
  console.log("Starting HTML to PPTX conversion...");

  const htmlFiles = await getHtmlFiles();
  console.log(`Found ${htmlFiles.length} HTML slides`);

  if (htmlFiles.length === 0) {
    console.error("No HTML files found in", HTML_DIR);
    process.exit(1);
  }

  const browser = await puppeteer.launch({
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox"]
  });

  const pptx = new PptxGenJS();
  pptx.defineLayout({ name: "CUSTOM", width: SLIDE_WIDTH_INCH, height: SLIDE_HEIGHT_INCH });
  pptx.layout = "CUSTOM";
  pptx.title = "Red Hat AI Assessment Service";
  pptx.author = "Red Hat";
  pptx.company = "Red Hat";
  pptx.subject = "AI Assessment";

  for (let i = 0; i < htmlFiles.length; i++) {
    const htmlPath = htmlFiles[i];
    const fileName = path.basename(htmlPath);
    console.log(`Processing (${i + 1}/${htmlFiles.length}): ${fileName}`);

    try {
      const screenshot = await captureScreenshot(browser, htmlPath);
      const base64Image = `data:image/png;base64,${screenshot.toString("base64")}`;

      const slide = pptx.addSlide();
      slide.addImage({
        data: base64Image,
        x: 0,
        y: 0,
        w: SLIDE_WIDTH_INCH,
        h: SLIDE_HEIGHT_INCH
      });
    } catch (err) {
      console.error(`Error processing ${fileName}:`, err.message);
    }
  }

  await browser.close();

  const outputDir = path.dirname(OUTPUT_PATH);
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  await pptx.writeFile({ fileName: OUTPUT_PATH });
  console.log(`\nPPTX saved to: ${OUTPUT_PATH}`);
  console.log(`Total slides: ${htmlFiles.length}`);
}

main().catch(err => {
  console.error("Fatal error:", err);
  process.exit(1);
});
