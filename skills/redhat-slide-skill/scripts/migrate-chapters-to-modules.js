#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const ws = require('./lib/workspaces');

const ROOT_DIR = path.join(__dirname, '..');
const PROJECTS_DIR = path.join(ROOT_DIR, 'projects');

const USAGE = `Usage:
  node scripts/migrate-chapters-to-modules.js [project ...] [--apply] [--map chapter-01=slug ...]

Options:
  --apply         Actually move files (default is dry-run, no changes).
  --map <pair>    Override auto-derived module slug for a chapter.
                  Repeatable: --map chapter-01=intro --map chapter-02=advanced
  --all           Migrate ALL course projects in projects/ (otherwise must list explicitly).

Examples:
  node scripts/migrate-chapters-to-modules.js agent-md                 # dry-run
  node scripts/migrate-chapters-to-modules.js agent-md --apply         # do it
  node scripts/migrate-chapters-to-modules.js agent-md --map chapter-01=agents-md-guide --apply
  node scripts/migrate-chapters-to-modules.js --all --apply
`;

function parseArgs(argv) {
  const args = argv.slice(2);
  const flags = { apply: false, all: false, mappings: {} };
  const positional = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--apply') {
      flags.apply = true;
    } else if (a === '--all') {
      flags.all = true;
    } else if (a === '--map') {
      const next = args[i + 1];
      if (!next || !next.includes('=')) {
        throw new Error(`--map requires value like chapter-01=slug`);
      }
      const [from, to] = next.split('=');
      flags.mappings[from] = to;
      i++;
    } else if (a.startsWith('--')) {
      throw new Error(`Unknown flag: ${a}`);
    } else {
      positional.push(a);
    }
  }
  return { flags, positional };
}

function readJsonSafe(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch {
    return null;
  }
}

function todayIso() {
  return new Date().toISOString().split('T')[0];
}

function listLegacyChapters(projectRoot) {
  return fs
    .readdirSync(projectRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory() && /^chapter-\d+$/.test(d.name))
    .map((d) => d.name)
    .sort();
}

function deriveSlugFromContent(chapterPath, fallback) {
  const candidates = [
    path.join(chapterPath, 'content.md'),
    path.join(chapterPath, 'agenda.md'),
  ];
  for (const candidate of candidates) {
    if (!fs.existsSync(candidate)) continue;
    const text = fs.readFileSync(candidate, 'utf-8');

    const fmMatch = text.match(/^---\s*\n([\s\S]*?)\n---/);
    if (fmMatch) {
      const topicMatch = fmMatch[1].match(/^topic:\s*["']?(.+?)["']?\s*$/m);
      if (topicMatch) {
        const slug = ws.slugify(topicMatch[1]).slice(0, 40);
        if (slug) return slug;
      }
    }
    const titleMatch = text.match(/^#\s+(.+?)\s*$/m);
    if (titleMatch) {
      const slug = ws.slugify(titleMatch[1]).slice(0, 40);
      if (slug) return slug;
    }
  }
  return fallback;
}

function loadCourseJson(projectRoot) {
  const p = path.join(projectRoot, 'course.json');
  if (!fs.existsSync(p)) {
    throw new Error(`Not a course project (no course.json): ${path.basename(projectRoot)}`);
  }
  return { path: p, data: JSON.parse(fs.readFileSync(p, 'utf-8')) };
}

function planMigration(projectName, mappings) {
  const projectRoot = path.join(PROJECTS_DIR, projectName);
  if (!fs.existsSync(projectRoot)) {
    throw new Error(`Project "${projectName}" not found`);
  }
  const courseJsonPath = path.join(projectRoot, 'course.json');
  if (!fs.existsSync(courseJsonPath)) {
    throw new Error(`"${projectName}" is not a course (no course.json)`);
  }
  const courseData = JSON.parse(fs.readFileSync(courseJsonPath, 'utf-8'));

  const chapters = listLegacyChapters(projectRoot);
  if (chapters.length === 0) {
    return { projectName, courseData, courseJsonPath, plan: [], notes: ['No legacy chapter-* dirs found.'] };
  }

  const plan = [];
  const usedSlugs = new Set();
  for (const chapterId of chapters) {
    const chapterPath = path.join(projectRoot, chapterId);
    const explicit = mappings[chapterId];
    let slug = explicit || deriveSlugFromContent(chapterPath, chapterId);
    let suffix = 2;
    let baseSlug = slug;
    while (usedSlugs.has(slug)) {
      slug = `${baseSlug}-${suffix}`;
      suffix++;
    }
    usedSlugs.add(slug);

    const moduleRoot = path.join(projectRoot, slug);
    const versionPath = path.join(moduleRoot, 'v1.0');

    const conflict = fs.existsSync(moduleRoot);
    plan.push({
      from: chapterPath,
      moduleRoot,
      versionPath,
      slug,
      chapterId,
      title:
        (Array.isArray(courseData.chapters)
          ? courseData.chapters.find((c) => c.id === chapterId)
          : null)?.title || chapterId,
      conflict,
    });
  }

  return { projectName, projectRoot, courseData, courseJsonPath, plan, notes: [] };
}

function printPlan(planResult) {
  const { projectName, plan, notes } = planResult;
  console.log(`\n📦 ${projectName}`);
  if (notes.length > 0) for (const n of notes) console.log(`   ${n}`);
  if (plan.length === 0) {
    console.log(`   (no migration needed)`);
    return;
  }
  for (const p of plan) {
    const flag = p.conflict ? '⚠️ CONFLICT' : 'OK';
    console.log(`   - ${p.chapterId}/  →  ${p.slug}/v1.0/   [${flag}]   "${p.title}"`);
  }
}

function moveDir(src, dst) {
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.renameSync(src, dst);
}

function applyMigration(planResult) {
  const { projectRoot, courseData, courseJsonPath, plan } = planResult;
  if (plan.length === 0) return { migrated: 0 };

  for (const p of plan) {
    if (p.conflict) {
      throw new Error(
        `Cannot migrate: ${p.moduleRoot} already exists. Resolve conflict first or pass --map.`
      );
    }
  }

  let migrated = 0;
  for (const p of plan) {
    fs.mkdirSync(p.moduleRoot, { recursive: true });
    const chapterContents = fs.readdirSync(p.from);
    for (const entry of chapterContents) {
      const src = path.join(p.from, entry);
      const dst = path.join(p.versionPath, entry);
      fs.mkdirSync(p.versionPath, { recursive: true });
      fs.renameSync(src, dst);
    }
    fs.rmdirSync(p.from);

    fs.symlinkSync('v1.0', path.join(p.moduleRoot, 'latest'));

    const moduleJson = {
      id: p.slug,
      title: p.title,
      description: '',
      created: todayIso(),
      updated: todayIso(),
      migratedFrom: p.chapterId,
    };
    fs.writeFileSync(
      path.join(p.moduleRoot, 'module.json'),
      JSON.stringify(moduleJson, null, 2) + '\n'
    );
    migrated++;
  }

  const newModules = plan.map((p, idx) => ({
    id: p.slug,
    title: p.title,
    order: idx + 1,
  }));
  courseData.modules = [
    ...(Array.isArray(courseData.modules) ? courseData.modules : []),
    ...newModules,
  ];
  delete courseData.chapters;
  courseData.updated = todayIso();
  fs.writeFileSync(courseJsonPath, JSON.stringify(courseData, null, 2) + '\n');

  return { migrated };
}

function findAllCourseProjects() {
  return fs
    .readdirSync(PROJECTS_DIR, { withFileTypes: true })
    .filter(
      (d) =>
        d.isDirectory() &&
        !d.name.startsWith('.') &&
        !d.name.startsWith('_') &&
        fs.existsSync(path.join(PROJECTS_DIR, d.name, 'course.json'))
    )
    .map((d) => d.name)
    .sort();
}

function main() {
  let parsed;
  try {
    parsed = parseArgs(process.argv);
  } catch (err) {
    console.error(`❌ ${err.message}`);
    console.error(USAGE);
    process.exit(1);
  }

  const { flags, positional } = parsed;

  if (positional.length === 0 && !flags.all) {
    console.log(USAGE);
    process.exit(0);
  }

  let targets = positional;
  if (flags.all) {
    targets = findAllCourseProjects();
    console.log(`Found ${targets.length} course projects: ${targets.join(', ')}`);
  }

  const allPlans = [];
  for (const projectName of targets) {
    try {
      const planResult = planMigration(projectName, flags.mappings);
      printPlan(planResult);
      allPlans.push(planResult);
    } catch (err) {
      console.error(`❌ ${projectName}: ${err.message}`);
    }
  }

  if (!flags.apply) {
    console.log('\n--- DRY-RUN ---');
    console.log('Add --apply to actually move files.');
    return;
  }

  console.log('\n--- APPLYING ---');
  let total = 0;
  for (const planResult of allPlans) {
    try {
      const r = applyMigration(planResult);
      total += r.migrated;
      if (r.migrated > 0) {
        console.log(`✅ ${planResult.projectName}: ${r.migrated} chapter(s) migrated`);
      }
    } catch (err) {
      console.error(`❌ ${planResult.projectName}: ${err.message}`);
    }
  }
  console.log(`\nDone. Total chapters migrated: ${total}`);
}

main();
