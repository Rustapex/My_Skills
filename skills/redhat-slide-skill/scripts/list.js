#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const ws = require('./lib/workspaces');
const { detectProjectType } = require('./lib/project-meta');

const PROJECTS_DIR = path.join(__dirname, '..', 'projects');

function readJsonSafe(p) {
  try {
    return JSON.parse(fs.readFileSync(p, 'utf-8'));
  } catch {
    return null;
  }
}

function listVersionDirs(parent) {
  return fs
    .readdirSync(parent, { withFileTypes: true })
    .filter((d) => d.isDirectory() && /^v\d/.test(d.name))
    .map((d) => d.name)
    .sort();
}

function listModuleDirs(projectRoot) {
  return fs
    .readdirSync(projectRoot, { withFileTypes: true })
    .filter(
      (d) =>
        d.isDirectory() &&
        !d.name.startsWith('.') &&
        d.name !== 'output' &&
        fs.existsSync(path.join(projectRoot, d.name, 'module.json'))
    )
    .map((d) => d.name)
    .sort();
}

function listLegacyChapterDirs(projectRoot) {
  return fs
    .readdirSync(projectRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory() && /^chapter-\d+$/.test(d.name))
    .map((d) => d.name)
    .sort();
}

function countSlides(htmlDir) {
  if (!fs.existsSync(htmlDir)) return 0;
  return fs.readdirSync(htmlDir).filter((f) => f.endsWith('.html')).length;
}

function describeStandard(projectName, projectRoot) {
  const versions = listVersionDirs(projectRoot);
  const latestPath = path.join(projectRoot, 'latest', 'project.json');
  let info = { title: projectName, slides: '?', status: 'unknown' };
  const latestData = readJsonSafe(latestPath);
  if (latestData) info = latestData;

  const lines = [];
  lines.push(`📊 ${projectName}`);
  lines.push(`   Title: ${info.title || projectName}`);
  lines.push(`   Versions: ${versions.join(', ') || 'none'}`);
  lines.push(`   Latest: ${versions[versions.length - 1] || 'none'}`);
  lines.push(`   Slides: ${info.slides ?? '?'} | Status: ${info.status || 'unknown'}`);
  if (info.workspace) lines.push(`   Workspace: ${info.workspace}`);
  return lines.join('\n');
}

function describeCourse(projectName, projectRoot) {
  const courseData = readJsonSafe(path.join(projectRoot, 'course.json')) || {};
  const moduleSlugs = listModuleDirs(projectRoot);
  const legacyChapters = listLegacyChapterDirs(projectRoot);

  const lines = [];
  lines.push(`📚 ${projectName} (course)`);
  lines.push(`   Title: ${courseData.title || projectName}`);
  if (courseData.workspace) lines.push(`   Workspace: ${courseData.workspace}`);

  if (moduleSlugs.length > 0) {
    lines.push(`   Modules: ${moduleSlugs.length}`);
    for (const slug of moduleSlugs) {
      const moduleData = readJsonSafe(path.join(projectRoot, slug, 'module.json')) || {};
      const versions = listVersionDirs(path.join(projectRoot, slug));
      const latestVersion = versions[versions.length - 1] || 'none';
      const slideCount =
        latestVersion !== 'none'
          ? countSlides(path.join(projectRoot, slug, latestVersion, 'html'))
          : 0;
      const versionStr = versions.length > 0 ? `[${versions.join(', ')}]` : '(no versions)';
      lines.push(
        `     - ${slug}: ${moduleData.title || slug} ${versionStr} (${slideCount} slides @ latest)`
      );
    }
  }

  if (legacyChapters.length > 0) {
    lines.push(`   Legacy chapters: ${legacyChapters.length} (run "npm run migrate-courses -- ${projectName} --apply" to migrate)`);
    for (const ch of legacyChapters) {
      const slideCount = countSlides(path.join(projectRoot, ch, 'html'));
      lines.push(`     - ${ch} (${slideCount} slides)`);
    }
  }

  if (moduleSlugs.length === 0 && legacyChapters.length === 0) {
    lines.push(`   (no modules or chapters yet)`);
  }

  lines.push(`   Status: ${courseData.status || 'unknown'}`);
  return lines.join('\n');
}

function describeWorkshop(projectName, projectRoot) {
  const workshopData = readJsonSafe(path.join(projectRoot, 'workshop.json')) || {};
  const moduleSlugs = listModuleDirs(projectRoot);
  const legacyChapters = listLegacyChapterDirs(projectRoot);

  const lines = [];
  lines.push(`🛠️ ${projectName} (workshop)`);
  lines.push(`   Title: ${workshopData.title || projectName}`);
  if (workshopData.workspace) lines.push(`   Workspace: ${workshopData.workspace}`);

  if (moduleSlugs.length > 0) {
    lines.push(`   Modules: ${moduleSlugs.length}`);
    for (const slug of moduleSlugs) {
      const moduleData = readJsonSafe(path.join(projectRoot, slug, 'module.json')) || {};
      const versions = listVersionDirs(path.join(projectRoot, slug));
      const latestVersion = versions[versions.length - 1] || 'none';
      const slideCount =
        latestVersion !== 'none'
          ? countSlides(path.join(projectRoot, slug, latestVersion, 'html'))
          : 0;
      const versionStr = versions.length > 0 ? `[${versions.join(', ')}]` : '(no versions)';
      lines.push(
        `     - ${slug}: ${moduleData.title || slug} ${versionStr} (${slideCount} slides @ latest)`
      );
    }
  }

  if (legacyChapters.length > 0) {
    lines.push(`   Legacy chapters: ${legacyChapters.length} (run "npm run migrate-courses -- ${projectName} --apply" to migrate)`);
    for (const ch of legacyChapters) {
      const slideCount = countSlides(path.join(projectRoot, ch, 'html'));
      lines.push(`     - ${ch} (${slideCount} slides)`);
    }
  }

  if (moduleSlugs.length === 0 && legacyChapters.length === 0) {
    lines.push(`   (no modules or chapters yet)`);
  }

  lines.push(`   Status: ${workshopData.status || 'unknown'}`);
  return lines.join('\n');
}

function main() {
  const args = process.argv.slice(2);
  const groupByWorkspace = args.includes('--by-workspace');

  console.log('\n📁 Red Hat Slide Projects\n');
  console.log('─'.repeat(70));

  if (!fs.existsSync(PROJECTS_DIR)) {
    console.log('No projects found.');
    return;
  }

  const projectNames = fs
    .readdirSync(PROJECTS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('.') && !d.name.startsWith('_'))
    .map((d) => d.name)
    .sort();

  if (projectNames.length === 0) {
    console.log('No projects found.');
    return;
  }

  let standardCount = 0;
  let courseCount = 0;
  let workshopCount = 0;

  const dispatchProject = (name, projectRoot) => {
    const projectType = detectProjectType(projectRoot);
    if (projectType === 'course') {
      courseCount++;
      console.log('\n' + describeCourse(name, projectRoot));
    } else if (projectType === 'workshop') {
      workshopCount++;
      console.log('\n' + describeWorkshop(name, projectRoot));
    } else {
      standardCount++;
      console.log('\n' + describeStandard(name, projectRoot));
    }
  };

  if (groupByWorkspace) {
    const groups = ws.listProjectsByWorkspace();
    for (const w of ws.listWorkspaces()) {
      const g = groups[w.id];
      if (!g || g.projects.length === 0) continue;
      console.log(`\n━━━ Workspace: ${w.name}  (${g.projects.length})  [${w.id}] ━━━`);
      for (const name of g.projects) {
        const projectRoot = path.join(PROJECTS_DIR, name);
        dispatchProject(name, projectRoot);
      }
    }
  } else {
    for (const name of projectNames) {
      const projectRoot = path.join(PROJECTS_DIR, name);
      dispatchProject(name, projectRoot);
    }
  }

  console.log('\n' + '─'.repeat(70));
  console.log(
    `Total: ${projectNames.length} project(s) (${standardCount} standard, ${courseCount} course, ${workshopCount} workshop)`
  );
  console.log(`Tip: --by-workspace flag to group by workspace.\n`);
}

main();
