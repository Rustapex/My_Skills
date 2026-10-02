#!/usr/bin/env node
/**
 * deploy-web.js
 *
 * HTML 슬라이드를 GitHub Pages용 docs/ 폴더로 배포
 * - HTML 파일 복사 및 경로 변환
 * - 아이콘 복사
 * - 인덱스 페이지 생성
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DOCS_DIR = path.join(ROOT, 'docs');
const PROJECTS_DIR = path.join(ROOT, 'projects');
const ICONS_SRC = path.join(ROOT, 'redhat', 'icons');
const ICONS_DEST = path.join(DOCS_DIR, 'assets', 'icons');

const PASSWORD_HASH = 'a]Zk#9Rv$2nL';

const AUTH_SCRIPT = `
<script>
(function() {
  var h = location.hostname;
  if (h === 'localhost' || h === '127.0.0.1') return;
  var k = 'rh_slides_auth';
  var p = [114,101,100,104,97,116,103,112,115].map(function(c){return String.fromCharCode(c)}).join('');
  if (sessionStorage.getItem(k) === 'ok') return;
  var i = prompt('Password required:');
  if (i === p) { sessionStorage.setItem(k, 'ok'); }
  else { document.body.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100vh;font-family:sans-serif;color:#666;">Access Denied</div>'; }
})();
</script>
`;

// 색상 출력
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  dim: '\x1b[2m'
};

function log(msg, color = 'reset') {
  console.log(`${colors[color]}${msg}${colors.reset}`);
}

/**
 * 디렉토리 재귀 생성
 */
function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

/**
 * 디렉토리 재귀 복사
 */
function copyDir(src, dest) {
  ensureDir(dest);
  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

/**
 * HTML 파일 내 아이콘 경로 변환
 * ../../../../redhat/icons/ → ../../assets/icons/
 */
function transformHtml(html) {
  let result = html.replace(/\.\.\/\.\.\/\.\.\/\.\.\/redhat\/icons\//g, '../../../assets/icons/');

  const noIndexMeta = '<meta name="robots" content="noindex, nofollow">';
  if (result.includes('<head>')) {
    result = result.replace('<head>', '<head>\n  ' + noIndexMeta);
  }

  return result;
}

/**
 * 프로젝트 스캔 및 배포
 */
function deployProjects() {
  const projects = [];

  // projects/ 하위 스캔
  const projectDirs = fs.readdirSync(PROJECTS_DIR, { withFileTypes: true })
    .filter(d => d.isDirectory() && !d.name.startsWith('.'));

  for (const projectDir of projectDirs) {
    const projectPath = path.join(PROJECTS_DIR, projectDir.name);
    const versions = [];

    // 버전 폴더 스캔 (v*.* 또는 chapter-*)
    const versionDirs = fs.readdirSync(projectPath, { withFileTypes: true })
      .filter(d => d.isDirectory() && (d.name.startsWith('v') || d.name.startsWith('chapter-')));

    for (const versionDir of versionDirs) {
      const versionPath = path.join(projectPath, versionDir.name);
      const htmlDir = path.join(versionPath, 'html');

      // html/ 폴더가 있는 경우만 처리
      if (fs.existsSync(htmlDir)) {
        const htmlFiles = fs.readdirSync(htmlDir)
          .filter(f => f.endsWith('.html'))
          .sort();

        if (htmlFiles.length > 0) {
          // 대상 디렉토리 생성
          const destDir = path.join(DOCS_DIR, projectDir.name, versionDir.name, 'slides');
          ensureDir(destDir);

          // HTML 파일 복사 및 변환
          for (const htmlFile of htmlFiles) {
            const srcFile = path.join(htmlDir, htmlFile);
            const destFile = path.join(destDir, htmlFile);

            let content = fs.readFileSync(srcFile, 'utf8');
            content = transformHtml(content);
            fs.writeFileSync(destFile, content);
          }

          log(`  ✓ ${projectDir.name}/${versionDir.name}: ${htmlFiles.length} slides`, 'green');

          versions.push({
            name: versionDir.name,
            slides: htmlFiles,
            path: `${projectDir.name}/${versionDir.name}`
          });
        }
      }
    }

    if (versions.length > 0) {
      projects.push({
        name: projectDir.name,
        versions: versions
      });

      // 프로젝트별 인덱스 생성
      for (const version of versions) {
        generateVersionIndex(projectDir.name, version);
      }
    }
  }

  return projects;
}

/**
 * 버전별 슬라이드 네비게이션 페이지 생성
 */
function generateVersionIndex(projectName, version) {
  const indexPath = path.join(DOCS_DIR, projectName, version.name, 'index.html');

  const slideLinks = version.slides.map((slide, i) => {
    const name = slide.replace('.html', '').replace(/^slide\d+-/, '');
    return `      <a href="slides/${slide}" class="slide-link" target="slideframe">
        <span class="slide-num">${i + 1}</span>
        <span class="slide-name">${name}</span>
      </a>`;
  }).join('\n');

  const html = `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="noindex, nofollow">
  <title>${projectName} - ${version.name}</title>
  ${AUTH_SCRIPT}
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Noto Sans KR', -apple-system, BlinkMacSystemFont, sans-serif;
      background: #1a1a1a;
      color: #fff;
      height: 100vh;
      display: flex;
    }
    .sidebar {
      width: 280px;
      background: #252525;
      border-right: 1px solid #333;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .header {
      padding: 20px;
      border-bottom: 1px solid #333;
    }
    .header h1 {
      font-size: 16px;
      font-weight: 600;
      color: #ee0000;
    }
    .header p {
      font-size: 12px;
      color: #888;
      margin-top: 4px;
    }
    .slide-list {
      flex: 1;
      overflow-y: auto;
      padding: 10px;
    }
    .slide-link {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 12px;
      color: #ccc;
      text-decoration: none;
      border-radius: 6px;
      margin-bottom: 4px;
      transition: all 0.15s;
    }
    .slide-link:hover {
      background: #333;
      color: #fff;
    }
    .slide-link.active {
      background: #ee0000;
      color: #fff;
    }
    .slide-num {
      width: 24px;
      height: 24px;
      background: #333;
      border-radius: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      font-weight: 600;
    }
    .slide-link.active .slide-num {
      background: rgba(255,255,255,0.2);
    }
    .slide-name {
      font-size: 13px;
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .main {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 40px;
      background: #1a1a1a;
    }
    iframe {
      width: 960px;
      height: 540px;
      border: none;
      border-radius: 8px;
      box-shadow: 0 20px 60px rgba(0,0,0,0.5);
      background: #fff;
    }
    .nav-hint {
      padding: 12px 20px;
      border-top: 1px solid #333;
      font-size: 11px;
      color: #666;
      text-align: center;
    }
    @media (max-width: 1200px) {
      iframe { width: 720px; height: 405px; }
    }
  </style>
</head>
<body>
  <div class="sidebar">
    <div class="header">
      <h1>${projectName}</h1>
      <p>${version.name} · ${version.slides.length} slides</p>
    </div>
    <div class="slide-list">
${slideLinks}
    </div>
    <div class="nav-hint">
      ← → 키보드로 네비게이션
    </div>
  </div>
  <div class="main">
    <iframe name="slideframe" src="slides/${version.slides[0]}"></iframe>
  </div>
  <script>
    const links = document.querySelectorAll('.slide-link');
    let currentIndex = 0;

    function setActive(index) {
      links.forEach((l, i) => l.classList.toggle('active', i === index));
      currentIndex = index;
    }

    links.forEach((link, i) => {
      link.addEventListener('click', () => setActive(i));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        const next = Math.min(currentIndex + 1, links.length - 1);
        setActive(next);
        links[next].click();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        const prev = Math.max(currentIndex - 1, 0);
        setActive(prev);
        links[prev].click();
      }
    });

    setActive(0);
  </script>
</body>
</html>`;

  fs.writeFileSync(indexPath, html);
}

/**
 * 루트 인덱스 (프로젝트 갤러리) 생성
 */
function generateRootIndex(projects) {
  const projectCards = projects.map(project => {
    const latestVersion = project.versions[project.versions.length - 1];
    const totalSlides = project.versions.reduce((sum, v) => sum + v.slides.length, 0);

    const versionLinks = project.versions.map(v =>
      `<a href="${v.path}/" class="version-link">${v.name}</a>`
    ).join('');

    return `      <div class="project-card">
        <div class="project-icon">📊</div>
        <div class="project-info">
          <h2>${project.name}</h2>
          <p>${project.versions.length} version(s) · ${totalSlides} slides</p>
          <div class="versions">${versionLinks}</div>
        </div>
      </div>`;
  }).join('\n');

  const html = `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="noindex, nofollow">
  <title>Red Hat Slides</title>
  ${AUTH_SCRIPT}
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700&display=swap" rel="stylesheet">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Noto Sans KR', -apple-system, BlinkMacSystemFont, sans-serif;
      background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%);
      min-height: 100vh;
      color: #fff;
    }
    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 60px 20px;
    }
    header {
      text-align: center;
      margin-bottom: 60px;
    }
    header h1 {
      font-size: 36px;
      font-weight: 700;
      margin-bottom: 12px;
    }
    header h1 span {
      color: #ee0000;
    }
    header p {
      color: #888;
      font-size: 16px;
    }
    .projects {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 24px;
    }
    .project-card {
      background: #252525;
      border-radius: 12px;
      padding: 24px;
      display: flex;
      gap: 20px;
      transition: all 0.2s;
      border: 1px solid #333;
    }
    .project-card:hover {
      transform: translateY(-4px);
      border-color: #ee0000;
      box-shadow: 0 12px 40px rgba(238, 0, 0, 0.15);
    }
    .project-icon {
      font-size: 32px;
      width: 56px;
      height: 56px;
      background: #333;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .project-info {
      flex: 1;
    }
    .project-info h2 {
      font-size: 18px;
      font-weight: 600;
      margin-bottom: 6px;
    }
    .project-info p {
      font-size: 13px;
      color: #888;
      margin-bottom: 12px;
    }
    .versions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .version-link {
      display: inline-block;
      padding: 6px 12px;
      background: #333;
      color: #fff;
      text-decoration: none;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 500;
      transition: all 0.15s;
    }
    .version-link:hover {
      background: #ee0000;
    }
    footer {
      text-align: center;
      margin-top: 60px;
      padding-top: 30px;
      border-top: 1px solid #333;
      color: #666;
      font-size: 13px;
    }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <h1><span>Red Hat</span> Slides</h1>
      <p>HTML 기반 프레젠테이션 갤러리</p>
    </header>
    <div class="projects">
${projectCards}
    </div>
    <footer>
      Generated by Red Hat Slide Team · ${new Date().toLocaleDateString('ko-KR')}
    </footer>
  </div>
</body>
</html>`;

  fs.writeFileSync(path.join(DOCS_DIR, 'index.html'), html);
}

function copyIcons() {
  if (fs.existsSync(ICONS_SRC)) {
    ensureDir(ICONS_DEST);
    copyDir(ICONS_SRC, ICONS_DEST);
    log('  ✓ Icons copied', 'green');
  }
}

function generateRobotsTxt() {
  const content = `User-agent: *
Disallow: /

User-agent: Googlebot
Disallow: /

User-agent: Bingbot
Disallow: /
`;
  fs.writeFileSync(path.join(DOCS_DIR, 'robots.txt'), content);
  log('  ✓ robots.txt generated', 'green');
}

/**
 * 메인 실행
 */
function main() {
  console.log();
  log('🌐 Deploying to docs/ for GitHub Pages', 'cyan');
  log('─'.repeat(50), 'dim');

  // docs 폴더 초기화 (assets 제외하고 기존 내용 삭제)
  ensureDir(DOCS_DIR);

  log('\n📦 Copying assets...', 'blue');
  copyIcons();
  generateRobotsTxt();

  // 프로젝트 배포
  log('\n📄 Deploying projects...', 'blue');
  const projects = deployProjects();

  // 루트 인덱스 생성
  log('\n📋 Generating index...', 'blue');
  generateRootIndex(projects);
  log('  ✓ Root index generated', 'green');

  // 완료
  console.log();
  log('─'.repeat(50), 'dim');
  log(`✅ Deploy complete!`, 'green');
  log(`   Output: ${DOCS_DIR}`, 'dim');
  log(`   Projects: ${projects.length}`, 'dim');
  log(`   Total versions: ${projects.reduce((sum, p) => sum + p.versions.length, 0)}`, 'dim');
  console.log();
  log('💡 Preview locally:', 'yellow');
  log('   npx http-server docs -p 8080', 'dim');
  log('   Open: http://localhost:8080', 'dim');
  console.log();
}

main();
