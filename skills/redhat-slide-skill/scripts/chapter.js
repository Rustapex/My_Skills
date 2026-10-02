#!/usr/bin/env node
/**
 * Deprecated — kept as a thin compatibility wrapper.
 * The "chapter" concept is replaced by "module" (slug-based, version-aware).
 * This script forwards to scripts/module.js with auto-generated chapter-NN slugs
 * for users who still rely on the old positional CLI shape.
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const args = process.argv.slice(2);
if (args.length < 1) {
  console.log('⚠️  npm run chapter is deprecated. Use: npm run module -- add <project> <slug> "<title>"');
  console.log('');
  console.log('Compatibility usage:');
  console.log('  node scripts/chapter.js <project> ["<title>"]');
  console.log('  → adds a module with slug "chapter-NN" (auto-numbered)');
  process.exit(1);
}

const [projectName, ...titleParts] = args;
const title = titleParts.join(' ');

const projectRoot = path.join(__dirname, '..', 'projects', projectName);
if (!fs.existsSync(path.join(projectRoot, 'course.json'))) {
  console.error(`❌ Course "${projectName}" not found (missing course.json).`);
  process.exit(1);
}

const courseJson = JSON.parse(fs.readFileSync(path.join(projectRoot, 'course.json'), 'utf-8'));
const modules = courseJson.modules || courseJson.chapters || [];
const numericSlugs = modules
  .map((m) => (m.id || '').match(/^chapter-(\d+)$/))
  .filter(Boolean)
  .map((m) => parseInt(m[1], 10));
const next = (numericSlugs.length === 0 ? 0 : Math.max(...numericSlugs)) + 1;
const slug = `chapter-${String(next).padStart(2, '0')}`;
const finalTitle = title || `Chapter ${next}`;

console.log('⚠️  Deprecation: npm run chapter — please switch to npm run module.');
console.log(`    Forwarding: module add ${projectName} ${slug} "${finalTitle}"`);

execFileSync(
  process.execPath,
  [path.join(__dirname, 'module.js'), 'add', projectName, slug, finalTitle],
  { stdio: 'inherit' }
);
