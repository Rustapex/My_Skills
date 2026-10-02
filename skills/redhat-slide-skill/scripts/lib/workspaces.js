/**
 * Workspace library — load, save, validate, and assign workspaces.
 *
 * Workspace = user-defined free-form group of projects (above project level).
 * Stored in `projects/_workspaces.json`. Each project's metadata
 * (project.json / course.json / workshop.json) MAY have `workspace: <id>`. Projects without
 * the field fall into the system "uncategorized" workspace.
 */
const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.join(__dirname, '..', '..');
const PROJECTS_DIR = path.join(ROOT_DIR, 'projects');
const WORKSPACES_FILE = path.join(PROJECTS_DIR, '_workspaces.json');

const UNCATEGORIZED = {
  id: 'uncategorized',
  name: 'Uncategorized',
  icon: 'folder',
  color: '#6b7280',
  order: 999,
  system: true,
  description: '워크스페이스가 지정되지 않은 프로젝트',
};

const DEFAULT_WORKSPACES = {
  $schema: 'https://example.com/redhat-slide-team/workspaces.schema.json',
  version: 1,
  workspaces: [UNCATEGORIZED],
};

function slugify(input) {
  if (!input) return '';
  return String(input)
    .toLowerCase()
    .trim()
    .replace(/[^\w\s가-힣-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function loadWorkspaces() {
  if (!fs.existsSync(WORKSPACES_FILE)) {
    saveWorkspaces(DEFAULT_WORKSPACES);
    return JSON.parse(JSON.stringify(DEFAULT_WORKSPACES));
  }
  const raw = fs.readFileSync(WORKSPACES_FILE, 'utf-8');
  let data;
  try {
    data = JSON.parse(raw);
  } catch (err) {
    throw new Error(`Failed to parse ${WORKSPACES_FILE}: ${err.message}`);
  }
  if (!Array.isArray(data.workspaces)) data.workspaces = [];
  if (!data.workspaces.some((w) => w.id === UNCATEGORIZED.id)) {
    data.workspaces.push({ ...UNCATEGORIZED });
  }
  return data;
}

function saveWorkspaces(data) {
  if (!fs.existsSync(PROJECTS_DIR)) {
    fs.mkdirSync(PROJECTS_DIR, { recursive: true });
  }
  fs.writeFileSync(WORKSPACES_FILE, JSON.stringify(data, null, 2) + '\n');
}

function getWorkspace(id) {
  return loadWorkspaces().workspaces.find((w) => w.id === id);
}

function listWorkspaces({ includeSystem = true } = {}) {
  const data = loadWorkspaces();
  const filtered = includeSystem
    ? data.workspaces
    : data.workspaces.filter((w) => !w.system);
  return filtered.slice().sort((a, b) => {
    const oa = a.order ?? 999;
    const ob = b.order ?? 999;
    if (oa !== ob) return oa - ob;
    return (a.name || '').localeCompare(b.name || '');
  });
}

function nextNonSystemOrder(workspaces) {
  const orders = workspaces.filter((w) => !w.system).map((w) => w.order ?? 0);
  return orders.length === 0 ? 1 : Math.max(...orders) + 1;
}

function createWorkspace({ id, name, icon, color, order, description }) {
  if (!name) throw new Error('Workspace name is required');
  const finalId = id ? slugify(id) : slugify(name);
  if (!finalId) throw new Error(`Cannot derive id from name: "${name}"`);

  const data = loadWorkspaces();
  if (data.workspaces.some((w) => w.id === finalId)) {
    throw new Error(`Workspace "${finalId}" already exists`);
  }

  const entry = {
    id: finalId,
    name,
    icon: icon || 'folder',
    color: color || '#0891b2',
    order: typeof order === 'number' ? order : nextNonSystemOrder(data.workspaces),
    description: description || '',
  };
  data.workspaces.push(entry);
  saveWorkspaces(data);
  return entry;
}

function updateWorkspace(id, patch) {
  const data = loadWorkspaces();
  const idx = data.workspaces.findIndex((w) => w.id === id);
  if (idx < 0) throw new Error(`Workspace "${id}" not found`);
  if (data.workspaces[idx].system && (patch.id || patch.system === false)) {
    throw new Error(`Cannot modify system workspace "${id}"`);
  }
  data.workspaces[idx] = { ...data.workspaces[idx], ...patch, id };
  saveWorkspaces(data);
  return data.workspaces[idx];
}

function deleteWorkspace(id) {
  const data = loadWorkspaces();
  const idx = data.workspaces.findIndex((w) => w.id === id);
  if (idx < 0) throw new Error(`Workspace "${id}" not found`);
  if (data.workspaces[idx].system) {
    throw new Error(`Cannot delete system workspace "${id}"`);
  }
  const removed = data.workspaces.splice(idx, 1)[0];
  saveWorkspaces(data);
  return removed;
}

function readJsonSafe(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch {
    return null;
  }
}

function listVersionDirs(projectRoot) {
  try {
    return fs
      .readdirSync(projectRoot, { withFileTypes: true })
      .filter((d) => d.isDirectory() && /^v\d/.test(d.name))
      .map((d) => d.name);
  } catch {
    return [];
  }
}

function projectMetadataPaths(projectRoot) {
  const paths = [];
  for (const containerFile of ['course.json', 'workshop.json']) {
    const candidate = path.join(projectRoot, containerFile);
    if (fs.existsSync(candidate)) paths.push(candidate);
  }

  const rootProjectJson = path.join(projectRoot, 'project.json');
  if (fs.existsSync(rootProjectJson)) paths.push(rootProjectJson);

  for (const v of listVersionDirs(projectRoot)) {
    const p = path.join(projectRoot, v, 'project.json');
    if (fs.existsSync(p)) paths.push(p);
  }
  return paths;
}

function readProjectWorkspace(projectName) {
  const projectRoot = path.join(PROJECTS_DIR, projectName);
  if (!fs.existsSync(projectRoot)) {
    throw new Error(`Project "${projectName}" not found`);
  }
  for (const p of projectMetadataPaths(projectRoot)) {
    const data = readJsonSafe(p);
    if (data && data.workspace) return data.workspace;
  }
  return UNCATEGORIZED.id;
}

function assignProject(projectName, workspaceId) {
  if (workspaceId !== UNCATEGORIZED.id && !getWorkspace(workspaceId)) {
    throw new Error(
      `Workspace "${workspaceId}" not found. Create it first with rh-sl-new-workspace.`
    );
  }
  const projectRoot = path.join(PROJECTS_DIR, projectName);
  if (!fs.existsSync(projectRoot)) {
    throw new Error(`Project "${projectName}" not found`);
  }

  const targets = projectMetadataPaths(projectRoot);
  if (targets.length === 0) {
    throw new Error(
      `Project "${projectName}" has no metadata file (course.json, workshop.json, or project.json) to update.`
    );
  }
  for (const p of targets) {
    const data = readJsonSafe(p) || {};
    data.workspace = workspaceId;
    fs.writeFileSync(p, JSON.stringify(data, null, 2) + '\n');
  }
  return targets;
}

function listProjectsByWorkspace() {
  const groups = {};
  for (const ws of listWorkspaces()) {
    groups[ws.id] = { workspace: ws, projects: [] };
  }
  if (!fs.existsSync(PROJECTS_DIR)) return groups;

  const projectDirs = fs
    .readdirSync(PROJECTS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('.') && !d.name.startsWith('_'))
    .map((d) => d.name);

  for (const name of projectDirs) {
    let wsId = UNCATEGORIZED.id;
    try {
      wsId = readProjectWorkspace(name);
    } catch {}
    if (!groups[wsId]) wsId = UNCATEGORIZED.id;
    groups[wsId].projects.push(name);
  }
  for (const id of Object.keys(groups)) {
    groups[id].projects.sort((a, b) => a.localeCompare(b));
  }
  return groups;
}

module.exports = {
  WORKSPACES_FILE,
  PROJECTS_DIR,
  UNCATEGORIZED_ID: UNCATEGORIZED.id,
  slugify,
  loadWorkspaces,
  saveWorkspaces,
  getWorkspace,
  listWorkspaces,
  createWorkspace,
  updateWorkspace,
  deleteWorkspace,
  readProjectWorkspace,
  assignProject,
  listProjectsByWorkspace,
};
