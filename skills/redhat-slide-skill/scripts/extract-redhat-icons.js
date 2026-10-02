const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const EXTRACTED_DIR = path.join(__dirname, '../assets/redhat-icons-extracted/ppt/media');
const OUTPUT_DIR = path.join(__dirname, '../assets/icons/redhat');

async function analyzeAndCopyIcons() {
  console.log('Analyzing Red Hat Icon Repository...');

  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  const mediaFiles = fs.readdirSync(EXTRACTED_DIR)
    .filter(f => f.endsWith('.png'))
    .sort((a, b) => {
      const numA = parseInt(a.match(/\d+/)?.[0] || '0');
      const numB = parseInt(b.match(/\d+/)?.[0] || '0');
      return numA - numB;
    });

  console.log(`Found ${mediaFiles.length} PNG images`);

  const stats = [];

  for (const file of mediaFiles) {
    const filePath = path.join(EXTRACTED_DIR, file);
    const fileStats = fs.statSync(filePath);

    try {
      const metadata = await sharp(filePath).metadata();
      stats.push({
        file,
        size: fileStats.size,
        width: metadata.width,
        height: metadata.height,
        format: metadata.format
      });
    } catch (err) {
      console.error(`Error reading ${file}:`, err.message);
    }
  }

  const iconCandidates = stats.filter(s => {
    const aspectRatio = s.width / s.height;
    const isSquareish = aspectRatio >= 0.8 && aspectRatio <= 1.2;
    const isSmallEnough = s.width <= 500 && s.height <= 500;
    const isReasonableSize = s.size < 150000;
    return isSquareish && isSmallEnough && isReasonableSize;
  });

  console.log(`\nFiltered to ${iconCandidates.length} icon candidates (square-ish, ≤500px, <150KB)`);

  console.log('\nCopying icons to assets/icons/redhat/...');
  let copied = 0;

  for (const icon of iconCandidates) {
    const sourcePath = path.join(EXTRACTED_DIR, icon.file);
    const destPath = path.join(OUTPUT_DIR, icon.file);
    fs.copyFileSync(sourcePath, destPath);
    copied++;

    if (copied % 50 === 0) {
      console.log(`  Copied ${copied}/${iconCandidates.length}...`);
    }
  }

  console.log(`\n✓ Successfully copied ${copied} Red Hat icons to assets/icons/redhat/`);

  console.log('\nIcon size distribution:');
  const sizes = {};
  iconCandidates.forEach(icon => {
    const key = `${icon.width}x${icon.height}`;
    sizes[key] = (sizes[key] || 0) + 1;
  });

  Object.entries(sizes)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .forEach(([size, count]) => {
      console.log(`  ${size}: ${count} icons`);
    });

  const catalogPath = path.join(OUTPUT_DIR, 'CATALOG.md');
  let catalog = '# Red Hat Official Icons\n\n';
  catalog += `Extracted from: Red Hat Icon Repository.pptx\n`;
  catalog += `Total icons extracted: ${copied}\n\n`;
  catalog += '## Usage\n\n';
  catalog += 'These are official Red Hat brand icons. Use in HTML slides:\n\n';
  catalog += '```html\n';
  catalog += '<img src="../../assets/icons/redhat/imageXX.png" style="width: 40pt; height: 40pt;">\n';
  catalog += '```\n\n';
  catalog += '## Icon List\n\n';

  iconCandidates.forEach((icon, idx) => {
    if (idx % 20 === 0) {
      catalog += `\n### Group ${Math.floor(idx / 20) + 1}\n\n`;
    }
    catalog += `- \`${icon.file}\` (${icon.width}×${icon.height}, ${(icon.size / 1024).toFixed(1)}KB)\n`;
  });

  fs.writeFileSync(catalogPath, catalog);
  console.log(`\n✓ Catalog saved to ${catalogPath}`);
}

analyzeAndCopyIcons().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
