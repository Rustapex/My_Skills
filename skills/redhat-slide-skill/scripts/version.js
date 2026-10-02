#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.join(__dirname, '..');
const PROJECTS_DIR = path.join(ROOT_DIR, 'projects');

const USAGE = `Usage:
  Standard project:
    node scripts/version.js <project> [from-version]

  Course module (multi-version per module):
    node scripts/version.js <project> <module> [from-version]

Examples:
  node scripts/version.js ai-assessment              # standard, from latest
  node scripts/version.js ai-assessment v1.0         # standard, from v1.0
  node scripts/version.js agent-md observability     # course module, from latest
  node scripts/version.js agent-md observability v1.0
`;

function todayIso() {
  return new Date().toISOString().split('T')[0];
}

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isSymbolicLink()) {
      const linkTarget = fs.readlinkSync(srcPath);
      try {
        fs.symlinkSync(linkTarget, destPath);
      } catch {}
    } else if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function listVersions(parentDir) {
  return fs
    .readdirSync(parentDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && /^v\d/.test(d.name))
    .map((d) => d.name)
    .sort();
}

function bumpVersionLabel(versionList) {
  if (versionList.length === 0) return 'v1.0';
  const lastNum = parseFloat(versionList[versionList.length - 1].replace('v', ''));
  return `v${(lastNum + 0.1).toFixed(1)}`;
}

function updateLatestSymlink(parentDir, newVersion) {
  const latestLink = path.join(parentDir, 'latest');
  if (fs.existsSync(latestLink) || fs.lstatSync(latestLink, { throwIfNoEntry: false })) {
    try {
      fs.unlinkSync(latestLink);
    } catch {}
  }
  fs.symlinkSync(newVersion, latestLink);
}

function rewriteProjectJsonVersion(versionPath, newVersion) {
  const projectJsonPath = path.join(versionPath, 'project.json');
  if (!fs.existsSync(projectJsonPath)) return;
  const projectJson = JSON.parse(fs.readFileSync(projectJsonPath, 'utf-8'));
  projectJson.version = newVersion.replace('v', '');
  projectJson.updated = todayIso();
  projectJson.status = 'draft';
  fs.writeFileSync(projectJsonPath, JSON.stringify(projectJson, null, 2) + '\n');
}

function copyForStandard({ projectName, fromVersionArg }) {
  const projectDir = path.join(PROJECTS_DIR, projectName);
  const versions = listVersions(projectDir);
  if (versions.length === 0) {
    throw new Error(`No versions found for "${projectName}".`);
  }
  const fromVersion = fromVersionArg || versions[versions.length - 1];
  const fromPath = path.join(projectDir, fromVersion);
  if (!fs.existsSync(fromPath)) {
    throw new Error(`Version "${fromVersion}" not found in "${projectName}".`);
  }
  const newVersion = bumpVersionLabel(versions);
  const newPath = path.join(projectDir, newVersion);
  copyDir(fromPath, newPath);
  rewriteProjectJsonVersion(newPath, newVersion);
  updateLatestSymlink(projectDir, newVersion);

  console.log(`\n✅ New version created: ${projectName}/${newVersion}`);
  console.log(`   Copied from: ${fromVersion}`);
  console.log(`   Path: projects/${projectName}/${newVersion}/`);
  console.log(`\nNext: Edit content, then run: npm run build -- ${projectName}\n`);
}

function copyForCourseModule({ projectName, moduleSlug, fromVersionArg }) {
  const projectDir = path.join(PROJECTS_DIR, projectName);
  if (!fs.existsSync(path.join(projectDir, 'course.json'))) {
    throw new Error(`"${projectName}" is not a course project.`);
  }
  const moduleDir = path.join(projectDir, moduleSlug);
  if (!fs.existsSync(moduleDir)) {
    throw new Error(`Module "${moduleSlug}" not found in course "${projectName}".`);
  }
  const versions = listVersions(moduleDir);
  if (versions.length === 0) {
    throw new Error(`No versions found in module "${projectName}/${moduleSlug}".`);
  }
  const fromVersion = fromVersionArg || versions[versions.length - 1];
  const fromPath = path.join(moduleDir, fromVersion);
  if (!fs.existsSync(fromPath)) {
    throw new Error(`Version "${fromVersion}" not found in module "${moduleSlug}".`);
  }
  const newVersion = bumpVersionLabel(versions);
  const newPath = path.join(moduleDir, newVersion);
  copyDir(fromPath, newPath);
  rewriteProjectJsonVersion(newPath, newVersion);
  updateLatestSymlink(moduleDir, newVersion);

  console.log(`\n✅ New module version created: ${projectName}/${moduleSlug}/${newVersion}`);
  console.log(`   Copied from: ${fromVersion}`);
  console.log(`   Path: projects/${projectName}/${moduleSlug}/${newVersion}/`);
  console.log(`\nNext: Edit content, then run: npm run build -- ${projectName} ${moduleSlug}\n`);
}

function looksLikeVersionLabel(s) {
  return typeof s === 'string' && /^v\d/.test(s);
}

function main() {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.log(USAGE);
    process.exit(0);
  }

  const projectName = args[0];
  const projectDir = path.join(PROJECTS_DIR, projectName);
  if (!fs.existsSync(projectDir)) {
    console.error(`❌ Project "${projectName}" not found.`);
    process.exit(1);
  }

  const isCourse = fs.existsSync(path.join(projectDir, 'course.json'));

  try {
    if (isCourse) {
      const second = args[1];
      const third = args[2];

      if (!second) {
        const modules = fs
          .readdirSync(projectDir, { withFileTypes: true })
          .filter((d) => d.isDirectory() && fs.existsSync(path.join(projectDir, d.name, 'module.json')))
          .map((d) => d.name);
        console.error(
          `❌ "${projectName}" is a course project — specify a module slug.\n` +
            `   Available modules: ${modules.join(', ') || '(none)'}\n` +
            `   Usage: node scripts/version.js ${projectName} <module> [from-version]`
        );
        process.exit(1);
      }

      if (looksLikeVersionLabel(second)) {
        console.error(
          `❌ "${projectName}" is a course project — module slug required before version.\n` +
            `   Usage: node scripts/version.js ${projectName} <module> [from-version]`
        );
        process.exit(1);
      }

      copyForCourseModule({
        projectName,
        moduleSlug: second,
        fromVersionArg: third,
      });
    } else {
      copyForStandard({
        projectName,
        fromVersionArg: args[1],
      });
    }
  } catch (err) {
    console.error(`❌ ${err.message}`);
    process.exit(1);
  }
}

main();
