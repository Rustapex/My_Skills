#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const ws = require('./lib/workspaces');
const { loadProjectMeta, saveProjectMeta } = require('./lib/project-meta');

const ROOT_DIR = path.join(__dirname, '..');
const PROJECTS_DIR = path.join(ROOT_DIR, 'projects');

function todayIso() {
  return new Date().toISOString().split('T')[0];
}

function parseArgs(argv) {
  const args = argv.slice(2);
  const flags = {};
  const positional = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = args[i + 1];
      if (next === undefined || next.startsWith('--')) {
        flags[key] = true;
      } else {
        flags[key] = next;
        i++;
      }
    } else {
      positional.push(a);
    }
  }
  return { flags, positional };
}

function nextModuleOrder(modules) {
  if (!modules || modules.length === 0) return 1;
  return Math.max(...modules.map((m) => m.order || 0)) + 1;
}

function addModule({ projectName, slug, title, description }) {
  const projectRoot = path.join(PROJECTS_DIR, projectName);
  if (!fs.existsSync(projectRoot)) {
    throw new Error(`Project "${projectName}" not found`);
  }

  const meta = loadProjectMeta(projectRoot);
  if (meta.type !== 'course' && meta.type !== 'workshop') {
    throw new Error(`Project "${projectName}" is not a multi-module project (course or workshop).`);
  }
  const courseData = meta.data;
  if (!Array.isArray(courseData.modules)) courseData.modules = [];

  const finalSlug = ws.slugify(slug || title);
  if (!finalSlug) {
    throw new Error('Cannot derive a module slug from the given input');
  }

  if (courseData.modules.some((m) => m.id === finalSlug)) {
    throw new Error(`Module "${finalSlug}" already exists in course "${projectName}"`);
  }

  const moduleRoot = path.join(projectRoot, finalSlug);
  if (fs.existsSync(moduleRoot)) {
    throw new Error(`Directory already exists: projects/${projectName}/${finalSlug}/`);
  }

  const versionPath = path.join(moduleRoot, 'v1.0');
  fs.mkdirSync(path.join(versionPath, 'html'), { recursive: true });

  const moduleEntry = {
    id: finalSlug,
    title: title || finalSlug,
    order: nextModuleOrder(courseData.modules),
  };
  if (description) moduleEntry.description = description;
  courseData.modules.push(moduleEntry);
  saveProjectMeta(meta.path, courseData);

  const moduleJson = {
    id: finalSlug,
    title: moduleEntry.title,
    description: description || '',
    created: todayIso(),
    updated: todayIso(),
  };
  fs.writeFileSync(
    path.join(moduleRoot, 'module.json'),
    JSON.stringify(moduleJson, null, 2) + '\n'
  );

  fs.writeFileSync(
    path.join(versionPath, 'content.md'),
    `# ${moduleEntry.title}\n\n## Slide 1: Title\n\n- Content here\n`
  );
  fs.symlinkSync('v1.0', path.join(moduleRoot, 'latest'));

  console.log(`\n✅ Module added to course "${projectName}":`);
  console.log(`   Slug:   ${finalSlug}`);
  console.log(`   Title:  ${moduleEntry.title}`);
  console.log(`   Path:   projects/${projectName}/${finalSlug}/v1.0/`);
  console.log(`\nNext steps:`);
  console.log(`  1. Edit projects/${projectName}/${finalSlug}/v1.0/content.md`);
  console.log(`  2. Build: npm run build -- ${projectName} ${finalSlug}\n`);
}

function listModules(projectName) {
  const projectRoot = path.join(PROJECTS_DIR, projectName);
  const meta = loadProjectMeta(projectRoot);
  if (meta.type !== 'course' && meta.type !== 'workshop') {
    throw new Error(`Project "${projectName}" is not a multi-module project (course or workshop).`);
  }
  const courseData = meta.data;
  const modules = courseData.modules || [];
  const typeLabel = meta.type === 'workshop' ? '🛠️ Workshop' : '📚 Course';
  console.log(`\n${typeLabel}: ${courseData.title || projectName} (${projectName})`);
  if (modules.length === 0) {
    console.log('   (no modules yet)');
    return;
  }
  console.log('─'.repeat(80));
  for (const m of modules.sort((a, b) => (a.order || 0) - (b.order || 0))) {
    const moduleRoot = path.join(projectRoot, m.id);
    let versions = [];
    if (fs.existsSync(moduleRoot)) {
      versions = fs
        .readdirSync(moduleRoot, { withFileTypes: true })
        .filter((d) => d.isDirectory() && /^v\d/.test(d.name))
        .map((d) => d.name)
        .sort();
    }
    const vstr = versions.length > 0 ? `[${versions.join(', ')}]` : '(no versions)';
    console.log(`  ${String(m.order || 0).padStart(2)}. ${m.id.padEnd(28)} ${vstr.padEnd(30)} ${m.title || ''}`);
  }
  console.log('');
}

const USAGE = `Usage:
  node scripts/module.js add <project> <slug> ["<title>"] [--description "<text>"]
  node scripts/module.js list <project>

Project must be a course or workshop project.

Examples:
  node scripts/module.js add agent-md observability "Observability 기초"
  node scripts/module.js list agent-md
`;

function main() {
  const { flags, positional } = parseArgs(process.argv);
  if (positional.length === 0) {
    console.log(USAGE);
    process.exit(0);
  }

  const cmd = positional[0];
  const rest = positional.slice(1);

  try {
    if (cmd === 'add') {
      const [projectName, slug, ...titleParts] = rest;
      if (!projectName || !slug) {
        throw new Error('Usage: module add <project> <slug> ["<title>"]');
      }
      const title = titleParts.join(' ') || slug;
      addModule({
        projectName,
        slug,
        title,
        description: typeof flags.description === 'string' ? flags.description : undefined,
      });
      return;
    }

    if (cmd === 'list') {
      const [projectName] = rest;
      if (!projectName) throw new Error('Usage: module list <project>');
      listModules(projectName);
      return;
    }

    console.error(`Unknown command: ${cmd}`);
    console.error(USAGE);
    process.exit(1);
  } catch (err) {
    console.error(`❌ ${err.message}`);
    process.exit(1);
  }
}

main();
