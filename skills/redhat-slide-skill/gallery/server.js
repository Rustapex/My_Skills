const http = require('http');
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const wsLib = require('../scripts/lib/workspaces');

function loadContainerMeta(projectPath) {
  const courseData = readJsonSafe(path.join(projectPath, 'course.json'));
  if (courseData) return { type: 'course', data: courseData };
  const workshopData = readJsonSafe(path.join(projectPath, 'workshop.json'));
  if (workshopData) return { type: 'workshop', data: workshopData };
  return null;
}

const PORT = 8091;
const ROOT_DIR = path.join(__dirname, '..');
const PROJECTS_DIR = path.join(ROOT_DIR, 'projects');
const GALLERY_DIR = __dirname;
const ENV_FILE = path.join(ROOT_DIR, '.env');

function loadEnvFile() {
  if (!fs.existsSync(ENV_FILE)) return;
  const lines = fs.readFileSync(ENV_FILE, 'utf-8').split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const m = /^([A-Z_][A-Z0-9_]*)\s*=\s*(.*)$/i.exec(line);
    if (!m) continue;
    let value = m[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (!(m[1] in process.env)) process.env[m[1]] = value;
  }
}
loadEnvFile();

function upsertEnvVar(name, value) {
  if (!/^[A-Z_][A-Z0-9_]*$/i.test(name)) throw new Error('invalid env var name');
  let content = fs.existsSync(ENV_FILE) ? fs.readFileSync(ENV_FILE, 'utf-8') : '';
  const lineRe = new RegExp('^' + name + '\\s*=.*$', 'm');
  const escaped = value.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  const newLine = `${name}="${escaped}"`;
  if (lineRe.test(content)) {
    content = content.replace(lineRe, newLine);
  } else {
    if (content && !content.endsWith('\n')) content += '\n';
    content += newLine + '\n';
  }
  fs.writeFileSync(ENV_FILE, content, { mode: 0o600 });
  process.env[name] = value;
}

const LIVE_RELOAD_ENABLED = process.env.LIVE_RELOAD !== '0';
const liveClients = new Set();
let liveBroadcastSeq = 0;
let liveDebounceTimer = null;
let liveDebouncedFiles = new Set();

function broadcastReload(file) {
  liveDebouncedFiles.add(file);
  if (liveDebounceTimer) return;
  liveDebounceTimer = setTimeout(() => {
    liveBroadcastSeq++;
    const payload = JSON.stringify({ files: Array.from(liveDebouncedFiles), seq: liveBroadcastSeq });
    const chunk = `id: ${liveBroadcastSeq}\nevent: reload\ndata: ${payload}\n\n`;
    for (const res of liveClients) {
      try { res.write(chunk); } catch {}
    }
    liveDebouncedFiles = new Set();
    liveDebounceTimer = null;
  }, 80);
}

function startLiveWatch() {
  if (!LIVE_RELOAD_ENABLED) return;
  if (!fs.existsSync(PROJECTS_DIR)) return;
  try {
    fs.watch(PROJECTS_DIR, { recursive: true }, (_eventType, filename) => {
      if (!filename) return;
      if (!filename.endsWith('.html')) return;
      if (filename.includes('.backup.')) return;
      broadcastReload(filename);
    });
    setInterval(() => {
      for (const res of liveClients) {
        try { res.write(': keepalive\n\n'); } catch {}
      }
    }, 25000).unref();
  } catch (e) {
    console.warn('  Live reload watcher disabled: ' + e.message);
  }
}

const LIVE_RELOAD_SCRIPT = `
<script data-live-reload>
(function(){
  if (window.__rhLiveReload) return;
  window.__rhLiveReload = true;
  function matchesThisDocument(files){
    var here = location.pathname;
    return files.some(function(f){ return here.endsWith(f) || here.indexOf(f) !== -1; });
  }
  function connect(){
    var es = new EventSource('/live-events');
    es.addEventListener('reload', function(e){
      var data = {}; try { data = JSON.parse(e.data); } catch(_){}
      var files = data.files || [];
      if (files.length && !matchesThisDocument(files)) return;
      clearTimeout(window.__rhLiveReloadTimer);
      window.__rhLiveReloadTimer = setTimeout(function(){ location.reload(); }, 80);
    });
    es.onerror = function(){ es.close(); setTimeout(connect, 1500); };
  }
  connect();
})();
</script>`;

const COMMENT_OVERLAY_SCRIPT = `\n<script src="/comment-overlay.js" data-rh-co></script>`;

function injectScripts(html, req) {
  const headers = (req && req.headers) || {};
  const ua = headers['user-agent'] || '';
  if (/HeadlessChrome|Puppeteer|Playwright/i.test(ua)) return html;
  const pathname = req && req.url ? req.url.split('?')[0] : '';
  if (!pathname.startsWith('/projects/')) return html;

  const dest = headers['sec-fetch-dest'];
  const isIframe = dest === 'iframe' || dest === 'frame';

  let out = html;
  if (!out.includes('data-rh-co')) {
    out = injectBeforeBodyClose(out, COMMENT_OVERLAY_SCRIPT);
  }
  if (LIVE_RELOAD_ENABLED && !isIframe && !out.includes('data-live-reload')) {
    out = injectBeforeBodyClose(out, LIVE_RELOAD_SCRIPT);
  }
  return out;
}

function injectBeforeBodyClose(html, snippet) {
  if (/<\/body>/i.test(html)) {
    return html.replace(/<\/body>/i, snippet + '</body>');
  }
  return html + snippet;
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  '.md': 'text/markdown',
  '.pdf': 'application/pdf'
};

function readJsonSafe(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch {
    return null;
  }
}

function loadWorkspaces() {
  const data = readJsonSafe(path.join(PROJECTS_DIR, '_workspaces.json'));
  if (!data || !Array.isArray(data.workspaces)) return [];
  return data.workspaces;
}

function projectWorkspaceId(projectPath) {
  const container = loadContainerMeta(projectPath);
  if (container && container.data.workspace) return container.data.workspace;
  const latest = readJsonSafe(path.join(projectPath, 'latest', 'project.json'));
  if (latest && latest.workspace) return latest.workspace;
  const versionDirs = fs.readdirSync(projectPath, { withFileTypes: true })
    .filter(d => d.isDirectory() && /^v\d/.test(d.name))
    .map(d => d.name);
  for (const v of versionDirs) {
    const data = readJsonSafe(path.join(projectPath, v, 'project.json'));
    if (data && data.workspace) return data.workspace;
  }
  return 'uncategorized';
}

function buildSlideEntries(htmlDir, urlPrefix) {
  if (!fs.existsSync(htmlDir)) return [];
  return fs.readdirSync(htmlDir)
    .filter(f => f.endsWith('.html') && f.startsWith('slide') && !f.includes('.backup'))
    .sort((a, b) => {
      const numA = parseInt(a.match(/slide(\d+)/)?.[1] || '0');
      const numB = parseInt(b.match(/slide(\d+)/)?.[1] || '0');
      return numA - numB;
    })
    .map(f => ({
      file: f,
      name: f.replace('.html', '').replace(/^slide\d+-/, ''),
      path: `${urlPrefix}/${f}`,
    }));
}

function buildVersionEntry({ projectName, versionName, versionPath, urlPrefix, modulePrefix }) {
  const version = {
    id: modulePrefix ? `${modulePrefix}/${versionName}` : versionName,
    name: versionName,
    slides: [],
    metadata: null,
  };
  if (modulePrefix) version.module = modulePrefix;

  const projectJson = readJsonSafe(path.join(versionPath, 'project.json'));
  if (projectJson) version.metadata = projectJson;

  version.slides = buildSlideEntries(path.join(versionPath, 'html'), urlPrefix);

  const pptxPath = path.join(versionPath, 'slides.pptx');
  version.hasPptx = fs.existsSync(pptxPath);
  if (version.hasPptx) {
    const pptxRel = modulePrefix
      ? `/projects/${projectName}/${modulePrefix}/${versionName}/slides.pptx`
      : `/projects/${projectName}/${versionName}/slides.pptx`;
    version.pptxPath = pptxRel;
  }
  return version;
}

function listSubVersions(parent) {
  return fs.readdirSync(parent, { withFileTypes: true })
    .filter(d => d.isDirectory() && /^v\d/.test(d.name))
    .map(d => d.name)
    .sort();
}

function readSymlinkSafe(linkPath) {
  try {
    return fs.readlinkSync(linkPath);
  } catch {
    return null;
  }
}

function buildModuleEntry({ projectName, moduleSlug, moduleRoot }) {
  const moduleData = readJsonSafe(path.join(moduleRoot, 'module.json')) || {};
  const versionNames = listSubVersions(moduleRoot);
  const versions = [];
  for (const versionName of versionNames) {
    const versionPath = path.join(moduleRoot, versionName);
    const version = buildVersionEntry({
      projectName,
      versionName,
      versionPath,
      urlPrefix: `/projects/${projectName}/${moduleSlug}/${versionName}/html`,
      modulePrefix: moduleSlug,
    });
    versions.push(version);
  }
  versions.sort((a, b) => {
    const vA = (a.name || '').replace(/[^\d.]/g, '');
    const vB = (b.name || '').replace(/[^\d.]/g, '');
    return vB.localeCompare(vA, undefined, { numeric: true });
  });

  let latest = readSymlinkSafe(path.join(moduleRoot, 'latest'));
  if (!latest && versions.length > 0) latest = versions[0].name;

  return {
    id: moduleSlug,
    title: moduleData.title || moduleSlug,
    description: moduleData.description || '',
    order: typeof moduleData.order === 'number' ? moduleData.order : null,
    versions,
    latest,
  };
}

function scanProjects() {
  const projects = [];
  if (!fs.existsSync(PROJECTS_DIR)) return projects;

  const projectDirs = fs.readdirSync(PROJECTS_DIR, { withFileTypes: true })
    .filter(d => d.isDirectory() && !d.name.startsWith('.') && !d.name.startsWith('_'))
    .map(d => d.name);

  for (const projectName of projectDirs) {
    const projectPath = path.join(PROJECTS_DIR, projectName);
    const project = {
      id: projectName,
      name: projectName,
      title: projectName,
      versions: [],
      type: 'standard',
    };

    const container = loadContainerMeta(projectPath);
    if (container) {
      project.type = container.type;
      project.title = container.data.title || projectName;
      project.description = container.data.description;
      project.modules = [];
    }

    project.workspace = projectWorkspaceId(projectPath);

    const subDirs = fs.readdirSync(projectPath, { withFileTypes: true })
      .filter(d =>
        d.isDirectory() &&
        !d.name.startsWith('.') &&
        d.name !== 'resources' &&
        d.name !== 'latest' &&
        d.name !== 'output'
      )
      .map(d => d.name);

    const modules = [];

    for (const subName of subDirs) {
      const subPath = path.join(projectPath, subName);
      const moduleJsonPath = path.join(subPath, 'module.json');

      if (fs.existsSync(moduleJsonPath)) {
        const moduleEntry = buildModuleEntry({
          projectName,
          moduleSlug: subName,
          moduleRoot: subPath,
        });
        modules.push(moduleEntry);
        for (const v of moduleEntry.versions) {
          if (v.slides.length > 0 || v.metadata) project.versions.push(v);
        }
        continue;
      }

      const version = buildVersionEntry({
        projectName,
        versionName: subName,
        versionPath: subPath,
        urlPrefix: `/projects/${projectName}/${subName}/html`,
      });

      if (!project.title || project.title === projectName) {
        if (version.metadata && version.metadata.title) {
          project.title = version.metadata.title;
        }
      }

      if (version.slides.length > 0 || version.metadata) {
        project.versions.push(version);
      }
    }

    if (project.type === 'course' || project.type === 'workshop') {
      modules.sort((a, b) => {
        if (a.order != null && b.order != null) return a.order - b.order;
        return (a.id || '').localeCompare(b.id || '');
      });
      project.modules = modules;
    }

    project.versions.sort((a, b) => {
      const vA = (a.id || '').replace(/[^\d.]/g, '');
      const vB = (b.id || '').replace(/[^\d.]/g, '');
      return vB.localeCompare(vA, undefined, { numeric: true });
    });

    const hasContent = project.versions.length > 0
      || ((project.type === 'course' || project.type === 'workshop') && Array.isArray(project.modules) && project.modules.length > 0);
    if (hasContent) {
      projects.push(project);
    }
  }

  projects.sort((a, b) => a.title.localeCompare(b.title));
  return projects;
}

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(payload));
}

const ASSET_MAX_BYTES = 10 * 1024 * 1024;
const ASSET_EXT_ALLOW = new Set(['.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.bmp', '.ico', '.mp4', '.webm', '.pdf']);
const SAFE_SLUG_RE = /^[A-Za-z0-9._-]+$/;

let simpleIconsIndex = null;
function siSlug(title) {
  return String(title).toLowerCase().replace(/\+/g, 'plus').replace(/\./g, 'dot').replace(/&/g, 'and').replace(/[^a-z0-9]/g, '');
}
async function loadSimpleIconsIndex() {
  try {
    const url = 'https://cdn.jsdelivr.net/npm/simple-icons@latest/_data/simple-icons.json';
    const res = await fetch(url);
    if (!res.ok) return;
    const data = await res.json();
    const items = Array.isArray(data) ? data : (data.icons || []);
    simpleIconsIndex = items.map((it) => ({
      title: it.title,
      slug: it.slug || siSlug(it.title),
      hex: it.hex,
      aliases: (it.aliases && it.aliases.aka) || [],
    }));
    console.log(`  simple-icons: ${simpleIconsIndex.length} brands indexed`);
  } catch (e) {
    console.warn('  simple-icons index load failed: ' + e.message);
  }
}
loadSimpleIconsIndex();

function searchSimpleIcons(q) {
  if (!simpleIconsIndex) return [];
  const qLow = q.toLowerCase();
  const matches = [];
  for (const it of simpleIconsIndex) {
    const t = it.title.toLowerCase();
    const exact = t === qLow;
    const startsWith = t.startsWith(qLow);
    const contains = t.includes(qLow) || it.slug.includes(qLow.replace(/\s+/g, '')) || it.aliases.some((a) => a.toLowerCase().includes(qLow));
    if (exact || startsWith || contains) {
      matches.push({
        title: it.title,
        category: 'simple-icons',
        route: `https://cdn.jsdelivr.net/npm/simple-icons@latest/icons/${it.slug}.svg`,
        source: 'simple-icons',
        hex: it.hex,
        rank: exact ? 0 : startsWith ? 1 : 2,
      });
    }
  }
  matches.sort((a, b) => a.rank - b.rank || a.title.localeCompare(b.title));
  return matches.slice(0, 24);
}

async function searchSvgl(q) {
  try {
    const upstream = await fetch('https://api.svgl.app?search=' + encodeURIComponent(q));
    if (!upstream.ok) return [];
    const data = await upstream.json();
    if (!Array.isArray(data)) return [];
    return data.slice(0, 24).map((it) => ({
      title: it.title,
      category: Array.isArray(it.category) ? it.category[0] : it.category,
      route: typeof it.route === 'string' ? it.route : (it.route && it.route.light) || '',
      source: 'svgl',
    }));
  } catch {
    return [];
  }
}

function resolveAssetDir(params) {
  const project = params.get('project');
  const version = params.get('version');
  const module = params.get('module') || '';
  if (!project || !version) throw new Error('project and version required');
  for (const part of [project, version, module].filter(Boolean)) {
    if (!SAFE_SLUG_RE.test(part)) throw new Error('invalid path segment: ' + part);
  }
  const dir = module
    ? path.join(PROJECTS_DIR, project, module, version, 'assets')
    : path.join(PROJECTS_DIR, project, version, 'assets');
  const resolved = path.resolve(dir);
  if (!resolved.startsWith(path.resolve(PROJECTS_DIR) + path.sep)) {
    throw new Error('path escapes projects directory');
  }
  return resolved;
}

function validateAssetName(name) {
  if (!name || typeof name !== 'string') throw new Error('name required');
  if (name.length > 100) throw new Error('name too long');
  if (name.startsWith('.') || name.includes('/') || name.includes('\\') || name.includes('..')) {
    throw new Error('invalid name');
  }
  const ext = path.extname(name).toLowerCase();
  if (!ASSET_EXT_ALLOW.has(ext)) throw new Error('unsupported extension: ' + ext);
  return name;
}

function listAssetsIn(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isFile() && !d.name.startsWith('.'))
    .map((d) => {
      const st = fs.statSync(path.join(dir, d.name));
      return { name: d.name, size: st.size, mtime: st.mtimeMs };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

function readBinaryBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > limit) {
        reject(new Error('payload too large (max ' + limit + ' bytes)'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

async function handleAssetApi(req, res, url) {
  const pathname = url.pathname;
  const params = url.searchParams;

  if (req.method === 'GET' && pathname === '/api/assets') {
    const dir = resolveAssetDir(params);
    return sendJson(res, 200, { status: 'ok', assets: listAssetsIn(dir), dir: path.relative(ROOT_DIR, dir) });
  }

  if (req.method === 'POST' && pathname === '/api/assets/upload') {
    const dir = resolveAssetDir(params);
    const name = validateAssetName(params.get('name'));
    const overwrite = params.get('overwrite') === 'true';
    fs.mkdirSync(dir, { recursive: true });
    const target = path.join(dir, name);
    if (fs.existsSync(target) && !overwrite) {
      return sendJson(res, 409, { status: 'conflict', message: 'asset exists', name });
    }
    const buf = await readBinaryBody(req, ASSET_MAX_BYTES);
    fs.writeFileSync(target, buf);
    return sendJson(res, 200, { status: 'ok', name, size: buf.length });
  }

  if (req.method === 'POST' && pathname === '/api/assets/rename') {
    const body = await readRequestBody(req);
    const p = new URLSearchParams();
    for (const k of ['project', 'module', 'version']) if (body[k]) p.set(k, body[k]);
    const dir = resolveAssetDir(p);
    const from = validateAssetName(body.from);
    const to = validateAssetName(body.to);
    const fromPath = path.join(dir, from);
    const toPath = path.join(dir, to);
    if (!fs.existsSync(fromPath)) return sendJson(res, 404, { status: 'error', message: 'not found' });
    if (fs.existsSync(toPath)) return sendJson(res, 409, { status: 'conflict', message: 'target exists' });
    fs.renameSync(fromPath, toPath);
    return sendJson(res, 200, { status: 'ok', from, to });
  }

  if (req.method === 'DELETE' && pathname === '/api/assets') {
    const dir = resolveAssetDir(params);
    const name = validateAssetName(params.get('name'));
    const target = path.join(dir, name);
    if (!fs.existsSync(target)) return sendJson(res, 404, { status: 'error', message: 'not found' });
    fs.unlinkSync(target);
    return sendJson(res, 200, { status: 'ok', name });
  }

  if (req.method === 'GET' && pathname === '/api/svgl/search') {
    const q = params.get('q') || '';
    if (!q.trim()) return sendJson(res, 200, { status: 'ok', results: [] });
    const [svglResults, siResults] = await Promise.all([searchSvgl(q), Promise.resolve(searchSimpleIcons(q))]);
    const seen = new Set();
    const merged = [];
    for (const r of [...svglResults, ...siResults]) {
      const key = r.source + ':' + r.title.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push(r);
    }
    return sendJson(res, 200, { status: 'ok', results: merged.slice(0, 40) });
  }

  if (req.method === 'GET' && pathname === '/api/unsplash/status') {
    return sendJson(res, 200, { status: 'ok', hasEnvKey: !!process.env.UNSPLASH_ACCESS_KEY });
  }

  if (req.method === 'POST' && pathname === '/api/unsplash/save-env-key') {
    const body = await readRequestBody(req).catch(() => ({}));
    const key = (body.key || '').trim();
    if (!key || key.length < 20 || key.length > 100 || !/^[A-Za-z0-9_-]+$/.test(key)) {
      return sendJson(res, 400, { status: 'error', message: 'invalid key format (expected 20-100 chars [A-Za-z0-9_-])' });
    }
    try {
      upsertEnvVar('UNSPLASH_ACCESS_KEY', key);
      return sendJson(res, 200, { status: 'ok', persisted: '.env', hasEnvKey: true });
    } catch (e) {
      return sendJson(res, 500, { status: 'error', message: e.message });
    }
  }

  if (req.method === 'POST' && pathname === '/api/unsplash/clear-env-key') {
    try {
      if (fs.existsSync(ENV_FILE)) {
        const content = fs.readFileSync(ENV_FILE, 'utf-8').replace(/^UNSPLASH_ACCESS_KEY\s*=.*\r?\n?/gm, '');
        fs.writeFileSync(ENV_FILE, content);
      }
      delete process.env.UNSPLASH_ACCESS_KEY;
      return sendJson(res, 200, { status: 'ok' });
    } catch (e) {
      return sendJson(res, 500, { status: 'error', message: e.message });
    }
  }

  if (req.method === 'GET' && pathname === '/api/unsplash/search') {
    const key = process.env.UNSPLASH_ACCESS_KEY || req.headers['x-unsplash-key'];
    if (!key) {
      return sendJson(res, 401, {
        status: 'error',
        code: 'no_key',
        message: 'No Unsplash key. Open the Unsplash modal to register a key (saved to browser or .env).',
      });
    }
    const q = params.get('q') || '';
    const page = parseInt(params.get('page') || '1', 10);
    const perPage = Math.min(30, Math.max(1, parseInt(params.get('per_page') || '20', 10)));
    if (!q.trim()) return sendJson(res, 200, { status: 'ok', results: [], total: 0 });
    try {
      const upstreamUrl = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(q)}&page=${page}&per_page=${perPage}&content_filter=high`;
      const upstream = await fetch(upstreamUrl, { headers: { Authorization: 'Client-ID ' + key, 'Accept-Version': 'v1' } });
      if (!upstream.ok) {
        const txt = await upstream.text().catch(() => '');
        return sendJson(res, upstream.status, { status: 'error', message: 'unsplash upstream ' + upstream.status, detail: txt.slice(0, 200) });
      }
      const data = await upstream.json();
      const slim = (data.results || []).map((p) => ({
        id: p.id,
        title: p.description || p.alt_description || 'Untitled',
        color: p.color,
        width: p.width,
        height: p.height,
        urls: { thumb: p.urls.thumb, small: p.urls.small, regular: p.urls.regular, full: p.urls.full },
        downloadLocation: p.links && p.links.download_location,
        photographer: { name: p.user.name, username: p.user.username, link: p.user.links && p.user.links.html },
      }));
      return sendJson(res, 200, { status: 'ok', results: slim, total: data.total || 0, totalPages: data.total_pages || 0, page });
    } catch (e) {
      return sendJson(res, 502, { status: 'error', message: 'unsplash fetch failed: ' + e.message });
    }
  }

  if (req.method === 'POST' && pathname === '/api/unsplash/track-download') {
    const key = process.env.UNSPLASH_ACCESS_KEY || req.headers['x-unsplash-key'];
    if (!key) return sendJson(res, 401, { status: 'error', code: 'no_key', message: 'No Unsplash key' });
    const body = await readRequestBody(req).catch(() => ({}));
    const downloadLocation = body.downloadLocation;
    if (!downloadLocation || typeof downloadLocation !== 'string' || !downloadLocation.startsWith('https://api.unsplash.com/')) {
      return sendJson(res, 400, { status: 'error', message: 'invalid downloadLocation' });
    }
    try {
      const r = await fetch(downloadLocation, { headers: { Authorization: 'Client-ID ' + key, 'Accept-Version': 'v1' } });
      const data = r.ok ? await r.json() : null;
      return sendJson(res, 200, { status: 'ok', tracked: r.ok, url: data && data.url });
    } catch (e) {
      return sendJson(res, 502, { status: 'error', message: 'unsplash track failed: ' + e.message });
    }
  }

  return sendJson(res, 404, { status: 'error', message: 'unknown asset route' });
}

async function handleWorkspaceApi(req, res, pathname) {
  const segments = pathname.split('/').filter(Boolean);

  if (req.method === 'POST' && pathname === '/api/workspaces') {
    let body;
    try { body = await readRequestBody(req); } catch { return sendJson(res, 400, { status: 'error', message: 'Invalid JSON body' }); }
    try {
      const created = wsLib.createWorkspace({
        name: body.name,
        id: body.id,
        icon: body.icon,
        color: body.color,
        order: typeof body.order === 'number' ? body.order : undefined,
        description: body.description,
      });
      return sendJson(res, 201, { status: 'ok', workspace: created });
    } catch (err) {
      return sendJson(res, 400, { status: 'error', message: err.message });
    }
  }

  if (req.method === 'PATCH' && segments[0] === 'api' && segments[1] === 'workspaces' && segments[2]) {
    const id = decodeURIComponent(segments[2]);
    let body;
    try { body = await readRequestBody(req); } catch { return sendJson(res, 400, { status: 'error', message: 'Invalid JSON body' }); }
    const patch = {};
    for (const key of ['name', 'icon', 'color', 'description']) {
      if (body[key] !== undefined) patch[key] = body[key];
    }
    if (typeof body.order === 'number') patch.order = body.order;
    if (Object.keys(patch).length === 0) {
      return sendJson(res, 400, { status: 'error', message: 'No fields to update' });
    }
    try {
      const updated = wsLib.updateWorkspace(id, patch);
      return sendJson(res, 200, { status: 'ok', workspace: updated });
    } catch (err) {
      return sendJson(res, 400, { status: 'error', message: err.message });
    }
  }

  if (req.method === 'DELETE' && segments[0] === 'api' && segments[1] === 'workspaces' && segments[2]) {
    const id = decodeURIComponent(segments[2]);
    let body = {};
    try { body = await readRequestBody(req); } catch { body = {}; }
    const reassignTo = body.reassignTo || wsLib.UNCATEGORIZED_ID;

    try {
      const projectsToReassign = scanProjects().filter(p => p.workspace === id).map(p => p.id);
      for (const projectName of projectsToReassign) {
        try { wsLib.assignProject(projectName, reassignTo); } catch {}
      }
      const removed = wsLib.deleteWorkspace(id);
      return sendJson(res, 200, { status: 'ok', removed, reassigned: projectsToReassign });
    } catch (err) {
      return sendJson(res, 400, { status: 'error', message: err.message });
    }
  }

  if (req.method === 'POST' && segments[0] === 'api' && segments[1] === 'projects' && segments[3] === 'workspace') {
    const projectName = decodeURIComponent(segments[2]);
    let body;
    try { body = await readRequestBody(req); } catch { return sendJson(res, 400, { status: 'error', message: 'Invalid JSON body' }); }
    if (!body.workspace) {
      return sendJson(res, 400, { status: 'error', message: 'workspace id required' });
    }
    try {
      wsLib.assignProject(projectName, body.workspace);
      return sendJson(res, 200, { status: 'ok', project: projectName, workspace: body.workspace });
    } catch (err) {
      return sendJson(res, 400, { status: 'error', message: err.message });
    }
  }

  if (req.method === 'DELETE' && segments[0] === 'api' && segments[1] === 'projects' && segments.length === 3) {
    const projectName = decodeURIComponent(segments[2]);
    if (!projectName || /[/\\]/.test(projectName) || projectName === '..' || projectName === '.' || projectName.includes('..')) {
      return sendJson(res, 400, { status: 'error', message: 'Invalid project name' });
    }
    if (projectName.startsWith('_') || projectName.startsWith('.')) {
      return sendJson(res, 403, { status: 'error', message: 'System or hidden directories cannot be deleted via API' });
    }
    const projectPath = path.join(PROJECTS_DIR, projectName);
    const resolved = path.resolve(projectPath);
    const projectsResolved = path.resolve(PROJECTS_DIR);
    if (!resolved.startsWith(projectsResolved + path.sep)) {
      return sendJson(res, 403, { status: 'error', message: 'Path escapes projects directory' });
    }
    if (!fs.existsSync(resolved)) {
      return sendJson(res, 404, { status: 'error', message: `Project "${projectName}" not found` });
    }
    try {
      fs.rmSync(resolved, { recursive: true, force: true });
      return sendJson(res, 200, { status: 'ok', deleted: projectName });
    } catch (err) {
      return sendJson(res, 500, { status: 'error', message: err.message });
    }
  }

  return false;
}

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Unsplash-Key');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  const url = new URL(req.url, `http://localhost:${PORT}`);
  const pathname = url.pathname;

  if (
    (req.method === 'POST' && (pathname === '/api/workspaces' || /^\/api\/projects\/[^/]+\/workspace$/.test(pathname))) ||
    (req.method === 'PATCH' && /^\/api\/workspaces\/[^/]+$/.test(pathname)) ||
    (req.method === 'DELETE' && (/^\/api\/workspaces\/[^/]+$/.test(pathname) || /^\/api\/projects\/[^/]+$/.test(pathname)))
  ) {
    handleWorkspaceApi(req, res, pathname).catch(err => {
      sendJson(res, 500, { status: 'error', message: err.message });
    });
    return;
  }

  if (pathname.startsWith('/api/assets') || pathname === '/api/svgl/search' || pathname.startsWith('/api/unsplash/')) {
    handleAssetApi(req, res, url).catch((err) => {
      sendJson(res, 500, { status: 'error', message: err.message });
    });
    return;
  }

  if (req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      let data;
      try {
        data = JSON.parse(body);
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'error', message: 'Invalid JSON body' }));
        return;
      }

      function validateSlidePath(p) {
        if (!p) return false;
        if (typeof p !== 'string') return false;
        if (!p.startsWith('projects/')) return false;
        if (p.includes('..')) return false;
        return true;
      }

      if (pathname === '/api/save-slide') {
        const { path: slidePath, content } = data;
        if (!validateSlidePath(slidePath)) {
          res.writeHead(403, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'error', message: 'Invalid or forbidden path' }));
          return;
        }
        const absPath = path.join(ROOT_DIR, slidePath);
        const backupPath = absPath.replace(/\.html$/, '.backup.html');
        const backupRelative = slidePath.replace(/\.html$/, '.backup.html');

        // Only create backup if one doesn't exist yet (preserve original)
        if (fs.existsSync(absPath) && !fs.existsSync(backupPath)) {
          try {
            fs.copyFileSync(absPath, backupPath);
          } catch (e) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ status: 'error', message: 'Failed to create backup: ' + e.message }));
            return;
          }
        }

        try {
          fs.mkdirSync(path.dirname(absPath), { recursive: true });
          fs.writeFileSync(absPath, content, 'utf-8');
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'ok', backup: backupRelative }));
        } catch (e) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'error', message: 'Failed to save file: ' + e.message }));
        }
        return;
      }

      if (pathname === '/api/reset-slide') {
        const { path: slidePath } = data;
        if (!validateSlidePath(slidePath)) {
          res.writeHead(403, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'error', message: 'Invalid or forbidden path' }));
          return;
        }
        const absPath = path.join(ROOT_DIR, slidePath);
        const backupPath = absPath.replace(/\.html$/, '.backup.html');

        if (!fs.existsSync(backupPath)) {
          res.writeHead(404, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'error', message: 'Backup not found' }));
          return;
        }

        try {
          fs.copyFileSync(backupPath, absPath);
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'ok' }));
        } catch (e) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'error', message: 'Failed to restore backup: ' + e.message }));
        }
        return;
      }

      if (pathname === '/api/delete-slide') {
        const { path: slidePath } = data;
        if (!slidePath || !validateSlidePath(slidePath)) {
          res.writeHead(403, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'error', message: 'Invalid or forbidden path' }));
          return;
        }
        const absPath = path.join(ROOT_DIR, slidePath);
        if (!fs.existsSync(absPath)) {
          res.writeHead(404, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'error', message: 'File not found' }));
          return;
        }
        try {
          fs.unlinkSync(absPath);
          const backupPath = absPath.replace(/\.html$/, '.backup.html');
          if (fs.existsSync(backupPath)) fs.unlinkSync(backupPath);
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'ok' }));
        } catch (e) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'error', message: 'Delete failed: ' + e.message }));
        }
        return;
      }

      if (pathname === '/api/export-pdf') {
        const { projectId, versionId } = data;
        if (!projectId || !versionId) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'error', message: 'projectId and versionId are required' }));
          return;
        }

        const projects = scanProjects();
        const project = projects.find(p => p.id === projectId);
        if (!project) {
          res.writeHead(404, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'error', message: 'Project not found' }));
          return;
        }
        const version = project.versions.find(v => v.id === versionId);
        if (!version || version.slides.length === 0) {
          res.writeHead(404, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'error', message: 'Version not found or has no slides' }));
          return;
        }

        (async () => {
          let browser;
          try {
            browser = await puppeteer.launch({ headless: 'new' });
            const page = await browser.newPage();
            // 720pt * 1.333 ≈ 960px, 405pt * 1.333 ≈ 540px
            await page.setViewport({ width: 960, height: 540 });

            const pdfBuffers = [];
            for (const slide of version.slides) {
              const slideUrl = `http://localhost:${PORT}${slide.path}`;
              await page.goto(slideUrl, { waitUntil: 'networkidle0' });
              await page.evaluateHandle('document.fonts.ready');
              const pdfBuffer = await page.pdf({
                width: '10in',    // 720pt = 10in (720/72)
                height: '5.625in', // 405pt = 5.625in (405/72)
                printBackground: true,
                margin: { top: 0, right: 0, bottom: 0, left: 0 }
              });
              pdfBuffers.push(pdfBuffer);
            }

            await browser.close();

            let finalPdf;
            try {
              const { PDFDocument } = require('pdf-lib');
              const mergedDoc = await PDFDocument.create();
              for (const buf of pdfBuffers) {
                const doc = await PDFDocument.load(buf);
                const pages = await mergedDoc.copyPages(doc, doc.getPageIndices());
                pages.forEach(p => mergedDoc.addPage(p));
              }
              finalPdf = await mergedDoc.save();
            } catch (e) {
              if (pdfBuffers.length === 1) {
                finalPdf = pdfBuffers[0];
              } else {
                finalPdf = pdfBuffers[pdfBuffers.length - 1];
                console.warn('pdf-lib not available; only last slide PDF returned. Install pdf-lib for full merge.');
              }
            }

            res.writeHead(200, {
              'Content-Type': 'application/pdf',
              'Content-Disposition': `attachment; filename="${projectId}-${versionId}.pdf"`
            });
            res.end(Buffer.from(finalPdf));
          } catch (e) {
            if (browser) {
              try { await browser.close(); } catch (_) {}
            }
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ status: 'error', message: 'PDF export failed: ' + e.message }));
          }
        })();
        return;
      }

      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'error', message: 'Not found' }));
    });
    return;
  }

  if (pathname === '/live-events') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no',
      'Access-Control-Allow-Origin': '*',
    });
    res.write('retry: 1500\n\n');
    res.write(`event: hello\ndata: ${JSON.stringify({ enabled: LIVE_RELOAD_ENABLED })}\n\n`);
    liveClients.add(res);
    req.on('close', () => { liveClients.delete(res); });
    return;
  }

  if (pathname === '/api/projects') {
    const projects = scanProjects();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ projects, total: projects.length }));
    return;
  }

  if (pathname === '/api/workspaces') {
    const workspaces = loadWorkspaces();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ workspaces }));
    return;
  }

  // API: Get single project details
  if (pathname.startsWith('/api/project/')) {
    const projectId = pathname.split('/')[3];
    const projects = scanProjects();
    const project = projects.find(p => p.id === projectId);
    if (project) {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(project));
    } else {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Project not found' }));
    }
    return;
  }

  if (pathname === '/edit' || pathname.startsWith('/edit/')) {
    serveFile(req, res, path.join(GALLERY_DIR, 'editor.html'));
    return;
  }

  if (pathname.startsWith('/projects/')) {
    const filePath = path.join(ROOT_DIR, pathname);
    serveFile(req, res, filePath);
    return;
  }

  if (pathname.startsWith('/redhat/')) {
    const filePath = path.join(ROOT_DIR, pathname);
    serveFile(req, res, filePath);
    return;
  }

  let filePath = pathname === '/' ? path.join(GALLERY_DIR, 'index.html') : path.join(GALLERY_DIR, pathname);
  serveFile(req, res, filePath);
});

function serveFile(req, res, filePath) {
  fs.readFile(filePath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404);
        res.end('Not found: ' + filePath);
      } else {
        res.writeHead(500);
        res.end('Server error');
      }
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    if (ext === '.html') {
      const injected = injectScripts(content.toString('utf-8'), req);
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(injected);
      return;
    }

    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);
  });
}

server.listen(PORT, () => {
  console.log(`
  ╔══════════════════════════════════════════╗
  ║     Red Hat Slide Gallery Server V2      ║
  ╠══════════════════════════════════════════╣
  ║  URL: http://localhost:${PORT}              ║
  ║  API: http://localhost:${PORT}/api/projects ║
  ╚══════════════════════════════════════════╝
  `);

  const projects = scanProjects();
  console.log(`  Found ${projects.length} projects with ${projects.reduce((sum, p) => sum + p.versions.length, 0)} versions`);
  console.log(`  Live reload: ${LIVE_RELOAD_ENABLED ? 'ON (watching projects/**/*.html)' : 'OFF (LIVE_RELOAD=0)'}\n`);

  startLiveWatch();
});
