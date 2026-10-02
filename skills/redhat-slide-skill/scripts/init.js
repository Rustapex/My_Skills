#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const ws = require('./lib/workspaces');

const RESOURCES_TEMPLATE = `# Resources

> 이 파일에 슬라이드 작성 시 참조할 자료를 한 줄에 하나씩 나열하세요.
> 절대경로, Obsidian wikilink ([[Note]]), URL 모두 지원합니다.
> '#'로 시작하는 줄은 주석으로 무시됩니다.
> 빈 줄도 무시됩니다.

# === 지원 타입 ===
# - .md / Obsidian wikilink ([[Note]])
# - .pdf / .pptx / .ppt / .docx / .doc
# - .png / .jpg / .jpeg / .svg / .webp (이미지)
# - .wav / .mp3 / .m4a / .flac (녹음 — 자동 transcribe)
# - https://... (URL — firecrawl + exa로 로드)

# === 예시 (주석 해제하고 사용) ===
# /Users/dangtongbyun/.../03-Projects/Inprogress/01-AI-Assessment/customer-info.md
# [[07-Knowledge/AI/AI-Assessment]]
# /Users/dangtongbyun/.../99-Attachments/linked-files/docs/proposal.pdf
# /Users/dangtongbyun/.../99-Attachments/linked-files/images/architecture.png
# /Users/dangtongbyun/.../99-Attachments/linked-files/recordings/meeting.wav
# https://www.redhat.com/en/topics/ai

# === 작성 영역 ===
`;

function writeResourcesIfMissing(projectRoot) {
  const target = path.join(projectRoot, 'resources.md');
  if (fs.existsSync(target)) {
    console.log(`   - resources.md (skipped: already exists)`);
    return;
  }
  fs.writeFileSync(target, RESOURCES_TEMPLATE);
  console.log(`   - resources.md (project-wide references)`);
}

function todayIso() {
  return new Date().toISOString().split('T')[0];
}

function parseArgs(argv) {
  const args = argv.slice(2);
  const flags = {};
  const positional = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--course') {
      flags.course = true;
    } else if (a === '--workshop') {
      flags.workshop = true;
    } else if (a.startsWith('--')) {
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

function ensureWorkspaceExists(workspaceId) {
  if (!workspaceId) return null;
  if (workspaceId === ws.UNCATEGORIZED_ID) return workspaceId;
  if (!ws.getWorkspace(workspaceId)) {
    throw new Error(
      `Workspace "${workspaceId}" not found. ` +
      `Create it first with: node scripts/workspace.js create "<name>"`
    );
  }
  return workspaceId;
}

function createStandardProject({ projectName, title, workspaceId }) {
  const projectRoot = path.join(__dirname, '..', 'projects', projectName);
  if (fs.existsSync(projectRoot)) {
    throw new Error(`Project "${projectName}" already exists.`);
  }

  const projectPath = path.join(projectRoot, 'v1.0');
  fs.mkdirSync(path.join(projectPath, 'html'), { recursive: true });

  const projectJson = {
    name: projectName,
    title,
    version: '1.0',
    created: todayIso(),
    updated: todayIso(),
    author: 'Red Hat Korea',
    slides: 0,
    status: 'draft',
    description: '',
    notes: '',
  };
  if (workspaceId) projectJson.workspace = workspaceId;

  fs.writeFileSync(
    path.join(projectPath, 'project.json'),
    JSON.stringify(projectJson, null, 2) + '\n'
  );
  fs.writeFileSync(
    path.join(projectPath, 'content.md'),
    `# ${title}\n\n## Slide 1: Title\n\n- Content here\n`
  );
  fs.symlinkSync('v1.0', path.join(projectRoot, 'latest'));

  writeResourcesIfMissing(projectRoot);

  console.log(`\n✅ Project created: ${projectName}`);
  console.log(`   Path: projects/${projectName}/v1.0/`);
  if (workspaceId) console.log(`   Workspace: ${workspaceId}`);
  console.log(`   Files:`);
  console.log(`   - resources.md (project-wide references)`);
  console.log(`   - content.md (edit this in Markdown)`);
  console.log(`   - project.json`);
  console.log(`   - html/ (auto-generated from content.md)`);
  console.log(`\nNext: Edit content.md, then run: npm run build -- ${projectName}\n`);
}

function createCourseProject({
  projectName,
  title,
  workspaceId,
  moduleSlug,
  moduleTitle,
}) {
  const projectRoot = path.join(__dirname, '..', 'projects', projectName);
  if (fs.existsSync(projectRoot)) {
    throw new Error(`Project "${projectName}" already exists.`);
  }

  const finalModuleSlug = ws.slugify(moduleSlug || 'intro') || 'intro';
  const finalModuleTitle = moduleTitle || title;

  const moduleRoot = path.join(projectRoot, finalModuleSlug);
  const versionPath = path.join(moduleRoot, 'v1.0');
  fs.mkdirSync(path.join(versionPath, 'html'), { recursive: true });

  const courseJson = {
    name: projectName,
    title,
    type: 'course',
    created: todayIso(),
    updated: todayIso(),
    author: 'Red Hat Korea',
    description: '',
    modules: [
      {
        id: finalModuleSlug,
        title: finalModuleTitle,
        order: 1,
      },
    ],
    status: 'draft',
  };
  if (workspaceId) courseJson.workspace = workspaceId;

  fs.writeFileSync(
    path.join(projectRoot, 'course.json'),
    JSON.stringify(courseJson, null, 2) + '\n'
  );

  const moduleJson = {
    id: finalModuleSlug,
    title: finalModuleTitle,
    description: '',
    created: todayIso(),
    updated: todayIso(),
  };
  fs.writeFileSync(
    path.join(moduleRoot, 'module.json'),
    JSON.stringify(moduleJson, null, 2) + '\n'
  );

  fs.writeFileSync(
    path.join(versionPath, 'content.md'),
    `# ${finalModuleTitle}\n\n## Slide 1: Title\n\n- Content here\n`
  );
  fs.symlinkSync('v1.0', path.join(moduleRoot, 'latest'));

  writeResourcesIfMissing(projectRoot);

  console.log(`\n✅ Course created: ${projectName}`);
  console.log(`   Path: projects/${projectName}/`);
  if (workspaceId) console.log(`   Workspace: ${workspaceId}`);
  console.log(`   Files:`);
  console.log(`   - course.json`);
  console.log(`   - resources.md (project-wide references)`);
  console.log(`   - ${finalModuleSlug}/module.json`);
  console.log(`   - ${finalModuleSlug}/v1.0/content.md (edit this)`);
  console.log(`   - ${finalModuleSlug}/v1.0/html/ (auto-generated)`);
  console.log(`   - ${finalModuleSlug}/latest -> v1.0`);
  console.log(`\nNext steps:`);
  console.log(`  1. Edit ${finalModuleSlug}/v1.0/content.md (Markdown)`);
  console.log(`  2. HTML slides will be auto-generated`);
  console.log(`  3. Run: npm run build -- ${projectName} ${finalModuleSlug}`);
  console.log(`\nTo add more modules:`);
  console.log(`  npm run module -- ${projectName} <module-slug> "<Module Title>"\n`);
}

function createWorkshopProject({
  projectName,
  title,
  workspaceId,
  moduleSlug,
  moduleTitle,
}) {
  const projectRoot = path.join(__dirname, '..', 'projects', projectName);
  if (fs.existsSync(projectRoot)) {
    throw new Error(`Project "${projectName}" already exists.`);
  }

  const finalModuleSlug = ws.slugify(moduleSlug || 'intro') || 'intro';
  const finalModuleTitle = moduleTitle || title;

  const moduleRoot = path.join(projectRoot, finalModuleSlug);
  const versionPath = path.join(moduleRoot, 'v1.0');
  fs.mkdirSync(path.join(versionPath, 'html'), { recursive: true });

  const workshopJson = {
    name: projectName,
    title,
    type: 'workshop',
    created: todayIso(),
    updated: todayIso(),
    author: 'Red Hat Korea',
    description: '',
    modules: [
      {
        id: finalModuleSlug,
        title: finalModuleTitle,
        order: 1,
      },
    ],
    status: 'draft',
  };
  if (workspaceId) workshopJson.workspace = workspaceId;

  fs.writeFileSync(
    path.join(projectRoot, 'workshop.json'),
    JSON.stringify(workshopJson, null, 2) + '\n'
  );

  const moduleJson = {
    id: finalModuleSlug,
    title: finalModuleTitle,
    description: '',
    created: todayIso(),
    updated: todayIso(),
  };
  fs.writeFileSync(
    path.join(moduleRoot, 'module.json'),
    JSON.stringify(moduleJson, null, 2) + '\n'
  );

  fs.writeFileSync(
    path.join(versionPath, 'content.md'),
    `# ${finalModuleTitle}\n\n## Slide 1: Title\n\n- Content here\n`
  );
  fs.symlinkSync('v1.0', path.join(moduleRoot, 'latest'));

  writeResourcesIfMissing(projectRoot);

  console.log(`\n✅ Workshop created: ${projectName}`);
  console.log(`   Path: projects/${projectName}/`);
  if (workspaceId) console.log(`   Workspace: ${workspaceId}`);
  console.log(`   Files:`);
  console.log(`   - workshop.json`);
  console.log(`   - resources.md (project-wide references)`);
  console.log(`   - ${finalModuleSlug}/module.json`);
  console.log(`   - ${finalModuleSlug}/v1.0/content.md (edit this)`);
  console.log(`   - ${finalModuleSlug}/v1.0/html/ (auto-generated)`);
  console.log(`   - ${finalModuleSlug}/latest -> v1.0`);
  console.log(`\nNext steps:`);
  console.log(`  1. Edit ${finalModuleSlug}/v1.0/content.md (Markdown)`);
  console.log(`  2. HTML slides will be auto-generated`);
  console.log(`  3. Run: npm run build -- ${projectName} ${finalModuleSlug}`);
  console.log(`\nTo add more modules:`);
  console.log(`  npm run module -- ${projectName} <module-slug> "<Module Title>"\n`);
}

function main() {
  const { flags, positional } = parseArgs(process.argv);

  if (positional.length < 1) {
    console.log('Usage:');
    console.log('  node scripts/init.js <project-name> [title] [--workspace <id>]');
    console.log('  node scripts/init.js --course <course-name> [title] \\');
    console.log('       [--module <slug>] [--module-title "<text>"] [--workspace <id>]');
    console.log('  node scripts/init.js --workshop <workshop-name> [title] \\');
    console.log('       [--module <slug>] [--module-title "<text>"] [--workspace <id>]');
    console.log('');
    console.log('Options:');
    console.log('  --course              Create a course project (multi-module structure)');
    console.log('  --workshop            Create a workshop project (multi-module structure)');
    console.log('  --workspace <id>      Assign to a workspace (must already exist)');
    console.log('  --module <slug>       (course/workshop only) First module slug. Default: "intro"');
    console.log('  --module-title <text> (course/workshop only) First module title. Default: project title');
    console.log('');
    console.log('Examples:');
    console.log('  node scripts/init.js openshift-intro "OpenShift Introduction"');
    console.log('  node scripts/init.js openshift-intro "OpenShift" --workspace client-proposals');
    console.log('  node scripts/init.js --course aiops "AIOps 강의"');
    console.log('  node scripts/init.js --course aiops "AIOps" \\');
    console.log('       --module observability --module-title "Observability 기초" \\');
    console.log('       --workspace personal-lectures');
    console.log('  node scripts/init.js --workshop qa-ws3 "QA Workshop 3"');
    process.exit(1);
  }

  const projectName = positional[0].toLowerCase().replace(/\s+/g, '-');
  const title = positional.slice(1).join(' ') || projectName;

  let workspaceId = null;
  if (flags.workspace) {
    workspaceId = ensureWorkspaceExists(flags.workspace);
  }

  try {
    if (flags.course && flags.workshop) {
      throw new Error('Cannot specify both --course and --workshop');
    }
    if (flags.course) {
      createCourseProject({
        projectName,
        title,
        workspaceId,
        moduleSlug: typeof flags.module === 'string' ? flags.module : undefined,
        moduleTitle: typeof flags['module-title'] === 'string' ? flags['module-title'] : undefined,
      });
    } else if (flags.workshop) {
      createWorkshopProject({
        projectName,
        title,
        workspaceId,
        moduleSlug: typeof flags.module === 'string' ? flags.module : undefined,
        moduleTitle: typeof flags['module-title'] === 'string' ? flags['module-title'] : undefined,
      });
    } else {
      createStandardProject({ projectName, title, workspaceId });
    }
  } catch (err) {
    console.error(`❌ ${err.message}`);
    process.exit(1);
  }
}

main();
