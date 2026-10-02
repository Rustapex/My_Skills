const React = require('react');
const ReactDOMServer = require('react-dom/server');
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

const ICONS_DIR = path.join(__dirname, '../assets/icons');
const METADATA_PATH = path.join(ICONS_DIR, 'icons.yaml');

const iconMap = {
  'target': require('react-icons/fa').FaBullseye,
  'chart-line': require('react-icons/fa').FaChartLine,
  'lightbulb': require('react-icons/fa').FaLightbulb,
  'rocket': require('react-icons/fa').FaRocket,
  'cogs': require('react-icons/fa').FaCogs,
  'server': require('react-icons/fa').FaServer,
  'database': require('react-icons/fa').FaDatabase,
  'shield-check': require('react-icons/fa').FaShieldAlt,
  'users': require('react-icons/fa').FaUsers,
  'user-check': require('react-icons/fa').FaUserCheck,
  'graduation-cap': require('react-icons/fa').FaGraduationCap,
  'check-circle': require('react-icons/fa').FaCheckCircle,
  'calendar': require('react-icons/fa').FaCalendarAlt,
  'clipboard-list': require('react-icons/fa').FaClipboardList,
  'filter': require('react-icons/fa').FaFilter,
  'file-text': require('react-icons/fa').FaFileAlt,
  'presentation': require('react-icons/fa').FaChalkboardTeacher,
  'comment-dots': require('react-icons/fa').FaCommentDots,
  'building': require('react-icons/fa').FaBuilding,
  'hospital': require('react-icons/fa').FaHospital,
  'landmark': require('react-icons/fa').FaLandmark,
  'industry': require('react-icons/fa').FaIndustry
};

async function rasterizeIcon(IconComponent, color, size, outputPath) {
  const svgString = ReactDOMServer.renderToStaticMarkup(
    React.createElement(IconComponent, { color: `#${color}`, size: size.toString() })
  );

  await sharp(Buffer.from(svgString))
    .png()
    .toFile(outputPath);
}

async function generateIcons() {
  console.log('Loading icons metadata...');
  const metadata = yaml.load(fs.readFileSync(METADATA_PATH, 'utf8'));

  const { default_size, default_color } = metadata.generation;

  console.log(`Generating ${metadata.icons.length} icons...`);

  for (const iconMeta of metadata.icons) {
    const IconComponent = iconMap[iconMeta.name];

    if (!IconComponent) {
      console.warn(`⚠️  Icon "${iconMeta.name}" not found in iconMap, skipping...`);
      continue;
    }

    const outputPath = path.join(ICONS_DIR, iconMeta.file);
    const color = iconMeta.color || default_color;
    const size = iconMeta.size || default_size;

    try {
      await rasterizeIcon(IconComponent, color, size, outputPath);
      console.log(`✓ Generated ${iconMeta.file} (${iconMeta.description})`);
    } catch (err) {
      console.error(`✗ Failed to generate ${iconMeta.file}:`, err.message);
    }
  }

  console.log('\nIcon generation complete!');
  console.log(`Icons saved to: ${ICONS_DIR}`);
}

generateIcons().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
