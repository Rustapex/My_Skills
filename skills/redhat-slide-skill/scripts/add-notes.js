#!/usr/bin/env node
/**
 * add-notes.js - Add speaker notes to an existing PPTX file
 *
 * Usage:
 *   node scripts/add-notes.js <project> [version]
 *
 * Reads: projects/<project>/<version>/speaker-notes.json
 * Modifies: projects/<project>/<version>/slides.pptx
 *
 * speaker-notes.json format:
 * [
 *   { "slide": 1, "notes": "Speaker notes for slide 1" },
 *   { "slide": 2, "notes": "Speaker notes for slide 2" }
 * ]
 */

const pptxgen = require('pptxgenjs');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const html2pptx = require('../engine/html2pptx');

async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.log('Usage: node scripts/add-notes.js <project> [version]');
    console.log('');
    console.log('Reads speaker-notes.json and rebuilds slides.pptx with notes.');
    process.exit(1);
  }

  const projectName = args[0];
  const version = args[1] || 'latest';
  const projectDir = path.join(__dirname, '..', 'projects', projectName);
  const versionPath = path.join(projectDir, version);

  const resolvedPath = fs.existsSync(versionPath)
    ? fs.realpathSync(versionPath)
    : versionPath;

  const notesPath = path.join(resolvedPath, 'speaker-notes.json');
  const htmlDir = path.join(resolvedPath, 'html');
  const outputPath = path.join(resolvedPath, 'slides.pptx');

  if (!fs.existsSync(notesPath)) {
    console.error(`❌ speaker-notes.json not found: ${notesPath}`);
    process.exit(1);
  }

  if (!fs.existsSync(htmlDir)) {
    console.error(`❌ HTML directory not found: ${htmlDir}`);
    process.exit(1);
  }

  const notes = JSON.parse(fs.readFileSync(notesPath, 'utf8'));
  const notesMap = new Map();
  for (const item of notes) {
    notesMap.set(item.slide, item.notes);
  }

  console.log(`📝 Adding speaker notes to: ${projectName}/${version}`);
  console.log(`   Notes: ${notes.length} slides`);
  console.log('─'.repeat(50));

  const htmlFiles = fs.readdirSync(htmlDir)
    .filter(f => f.endsWith('.html'))
    .sort();

  const pptx = new pptxgen();
  pptx.layout = 'LAYOUT_16x9';

  const projectJsonPath = path.join(resolvedPath, 'project.json');
  if (fs.existsSync(projectJsonPath)) {
    const projectInfo = JSON.parse(fs.readFileSync(projectJsonPath, 'utf8'));
    pptx.title = projectInfo.title || projectName;
    pptx.author = projectInfo.author || 'Red Hat Korea';
  }

  let successCount = 0;
  let notesCount = 0;

  for (let i = 0; i < htmlFiles.length; i++) {
    const file = htmlFiles[i];
    const filePath = path.join(htmlDir, file);
    const slideNum = i + 1;

    process.stdout.write(`Processing (${slideNum}/${htmlFiles.length}): ${file}`);

    try {
      const { slide } = await html2pptx(filePath, pptx);

      if (notesMap.has(slideNum)) {
        slide.addNotes(notesMap.get(slideNum));
        notesCount++;
        process.stdout.write(' ✓ +notes');
      } else {
        process.stdout.write(' ✓');
      }

      console.log('');
      successCount++;
    } catch (err) {
      console.log(` ✗ ${err.message}`);
    }
  }

  await pptx.writeFile({ fileName: outputPath });

  console.log('─'.repeat(50));
  console.log(`✅ Build complete with speaker notes!`);
  console.log(`   Output: ${outputPath}`);
  console.log(`   Slides: ${successCount}, Notes: ${notesCount}`);
}

main().catch(err => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});
