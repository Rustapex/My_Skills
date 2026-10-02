/**
 * resources-loader: Loads resources declared in projects/<name>/resources.md.
 * Provides type detection, parsing, and per-type loaders for downstream slide commands.
 */
'use strict';

const fs = require('fs');
const path = require('path');

const IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.svg', '.webp', '.gif']);
const RECORDING_EXTS = new Set(['.wav', '.mp3', '.m4a', '.flac', '.ogg', '.webm']);
const DOC_PPTX_EXTS = new Set(['.pptx', '.ppt']);
const DOC_DOCX_EXTS = new Set(['.docx', '.doc']);

/**
 * Detect resource type from a raw resources.md line.
 * @param {string} rawLine
 * @returns {'empty'|'comment'|'wikilink'|'url'|'markdown'|'pdf'|'pptx'|'docx'|'image'|'recording'|'unknown'}
 */
function detectType(rawLine) {
  const trimmed = (rawLine == null ? '' : String(rawLine)).trim();

  if (trimmed === '') return 'empty';
  if (trimmed.startsWith('#')) return 'comment';
  if (/^\[\[.+\]\]$/.test(trimmed)) return 'wikilink';
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return 'url';

  const ext = path.extname(trimmed).toLowerCase();

  if (ext === '.md') return 'markdown';
  if (ext === '.pdf') return 'pdf';
  if (DOC_PPTX_EXTS.has(ext)) return 'pptx';
  if (DOC_DOCX_EXTS.has(ext)) return 'docx';
  if (IMAGE_EXTS.has(ext)) return 'image';
  if (RECORDING_EXTS.has(ext)) return 'recording';

  return 'unknown';
}

// ─── Stubs (filled in by later tasks) ──────────────────────

/**
 * Parse a resources.md file into a list of entries.
 * @param {string} filePath - absolute path to resources.md
 * @returns {Array<{type: string, raw: string, lineNumber: number, error?: string}>}
 */
function parseResourcesFile(filePath) {
  if (!fs.existsSync(filePath)) return [];

  const text = fs.readFileSync(filePath, 'utf-8');
  const lines = text.split('\n');
  const items = [];

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (trimmed === '') continue;
    if (trimmed.startsWith('#')) continue;

    const type = detectType(trimmed);
    const entry = { type, raw: trimmed, lineNumber: i + 1 };
    if (type === 'unknown') entry.error = 'unknown_type';
    items.push(entry);
  }

  return items;
}

/**
 * Walk up from any path inside a project to find the project root.
 * Project root is identified by presence of: course.json, project.json (one level up via v1.0), latest symlink, or v1.0 directory.
 * @param {string} anyPath - absolute path that is or is inside a project directory
 * @returns {string} absolute path to project root
 */
function findProjectRoot(anyPath) {
  const base = path.basename(anyPath);
  // version directory like v1.0, v2.0, v10.5
  if (/^v\d+(\.\d+)?$/.test(base)) {
    return path.dirname(anyPath);
  }
  // chapter directory like chapter-01, chapter-23
  if (/^chapter-\d+$/.test(base)) {
    return path.dirname(anyPath);
  }
  return anyPath;
}

/**
 * Get the absolute path to resources.md for a given project.
 * resources.md always lives at the project root (NOT inside v1.0/ or chapter-NN/).
 * @param {string} projectDir - absolute path to project directory (or any path inside it like v1.0)
 * @returns {string} absolute path to <projectRoot>/resources.md
 */
function getResourcesPath(projectDir) {
  const root = findProjectRoot(projectDir);
  return path.join(root, 'resources.md');
}

const LARGE_FILE_THRESHOLD = 10 * 1024 * 1024; // 10MB

/**
 * Load a markdown file's raw text content.
 * @param {string} absPath - absolute path to .md file
 * @returns {{status: string, type: 'markdown', path: string, content?: string, sizeBytes?: number, error?: string, warnings?: string[]}}
 */
function loadMarkdown(absPath) {
  if (!fs.existsSync(absPath)) {
    return { status: 'missing', type: 'markdown', path: absPath, error: 'file_not_found' };
  }
  const stat = fs.statSync(absPath);
  const result = {
    status: 'ok',
    type: 'markdown',
    path: absPath,
    content: fs.readFileSync(absPath, 'utf-8'),
    sizeBytes: stat.size,
  };
  if (stat.size > LARGE_FILE_THRESHOLD) {
    result.warnings = ['large_file'];
  }
  return result;
}

/**
 * Load a document file (PDF/PPTX/DOCX).
 * Sync-only API. Defers heavy parsing to consumers via handoff hints.
 *  - PDF: try-require pdf-parse for availability check only. We don't actually parse here
 *    (pdf-parse is async); instead we return a 'pdf_handoff' status with a hint that
 *    consumers can either install pdf-parse and call it themselves, or use multimodal-looker.
 *  - PPTX/DOCX: 'binary_handoff' — consumer uses multimodal-looker.
 * @param {string} absPath - absolute path to document file
 * @param {'pdf'|'pptx'|'docx'} type
 * @returns {{status: string, type: string, path: string, sizeBytes?: number, hint?: string, error?: string, warnings?: string[]}}
 */
function loadDocument(absPath, type) {
  if (!fs.existsSync(absPath)) {
    return { status: 'missing', type, path: absPath, error: 'file_not_found' };
  }
  const stat = fs.statSync(absPath);
  const sizeBytes = stat.size;

  let result;
  if (type === 'pdf') {
    // Check pdf-parse availability (informational; we don't parse synchronously)
    let pdfParseAvailable = false;
    try {
      // eslint-disable-next-line global-require
      require.resolve('pdf-parse');
      pdfParseAvailable = true;
    } catch (_e) {
      pdfParseAvailable = false;
    }
    result = {
      status: pdfParseAvailable ? 'pdf_handoff' : 'unsupported',
      type: 'pdf',
      path: absPath,
      sizeBytes,
      hint: pdfParseAvailable
        ? 'pdf-parse installed; use loadDocumentAsync (TBD) or multimodal-looker'
        : 'pdf-parse not installed; use multimodal-looker agent',
    };
    if (!pdfParseAvailable) result.error = 'pdf-parse not installed';
  } else if (type === 'pptx' || type === 'docx') {
    result = {
      status: 'binary_handoff',
      type,
      path: absPath,
      sizeBytes,
      hint: 'use multimodal-looker agent',
    };
  } else {
    result = {
      status: 'invalid',
      type,
      path: absPath,
      sizeBytes,
      error: 'unknown_document_type',
    };
  }

  if (sizeBytes > LARGE_FILE_THRESHOLD) {
    result.warnings = (result.warnings || []).concat(['large_file']);
  }
  return result;
}

/**
 * Load image metadata. NEVER includes raw image bytes (would explode token budget).
 * Consumers should embed `path` in HTML or hand off to a vision agent (multimodal-looker).
 * Note: kept synchronous for consistency with other loaders. Dimension extraction
 * (e.g. via sharp) is async and would force this loader async, so it is intentionally
 * omitted here. A future task may add an async `loadImageMeta` if dimensions are needed.
 * @param {string} absPath - absolute path to image file
 * @returns {{status: string, type: 'image', path: string, sizeBytes?: number, hint?: string, error?: string, warnings?: string[]}}
 */
function loadImage(absPath) {
  if (!fs.existsSync(absPath)) {
    return { status: 'missing', type: 'image', path: absPath, error: 'file_not_found' };
  }
  const stat = fs.statSync(absPath);
  const result = {
    status: 'ok',
    type: 'image',
    path: absPath,
    sizeBytes: stat.size,
    hint: 'embed_in_html_or_describe_via_multimodal',
  };
  if (stat.size > LARGE_FILE_THRESHOLD) {
    result.warnings = ['large_file'];
  }
  return result;
}

/**
 * Load a recording's transcript via mtime-based cache.
 * NEVER transcribes inline (whisper is async + heavy); returns a 'transcribe_pending'
 * handoff status when cache miss/stale, so the consumer can run async transcribe.
 *
 * Cache path: <projectDir>/.cache/transcripts/<basename>.transcript.md
 *
 * @param {string} absPath - absolute path to audio file
 * @param {{projectDir?: string}} [options]
 * @returns {object}
 */
function loadRecording(absPath, options) {
  const opts = options || {};
  if (!fs.existsSync(absPath)) {
    return { status: 'missing', type: 'recording', path: absPath, error: 'file_not_found' };
  }

  if (!opts.projectDir) {
    return {
      status: 'invalid',
      type: 'recording',
      path: absPath,
      error: 'projectDir option required for cache path resolution',
    };
  }

  const cacheDir = path.join(opts.projectDir, '.cache', 'transcripts');
  const transcriptPath = path.join(cacheDir, path.basename(absPath) + '.transcript.md');

  const audioStat = fs.statSync(absPath);

  if (fs.existsSync(transcriptPath)) {
    const cacheStat = fs.statSync(transcriptPath);
    if (cacheStat.mtimeMs >= audioStat.mtimeMs) {
      return {
        status: 'ok',
        source: 'cache',
        type: 'recording',
        path: absPath,
        transcriptPath,
        content: fs.readFileSync(transcriptPath, 'utf-8'),
        sizeBytes: cacheStat.size,
      };
    }
    return {
      status: 'transcribe_pending',
      source: 'stale',
      type: 'recording',
      path: absPath,
      transcriptPath,
      hint: 'cache exists but is older than audio; consumer should re-transcribe',
    };
  }

  // Auto-create the cache directory so consumers can write directly to transcriptPath
  try { fs.mkdirSync(cacheDir, { recursive: true }); } catch (_e) { /* best-effort */ }

  return {
    status: 'transcribe_pending',
    source: 'no_cache',
    type: 'recording',
    path: absPath,
    transcriptPath,
    hint: 'no cache; consumer should run transcribe(audioPath) and write transcriptPath',
  };
}

/**
 * Build an MCP-tool-handoff descriptor for a URL.
 * This loader does NOT fetch the URL — it returns instructions for the calling agent
 * to invoke the appropriate MCP tool (firecrawl primary, exa/firecrawl_search fallback).
 * @param {string} url
 * @param {object} [options]  // reserved for future overrides; currently unused
 * @returns {object}
 */
function loadUrl(url, options) {
  if (typeof url !== 'string' || url.trim() === '') {
    return { status: 'invalid', type: 'url', raw: url, error: 'invalid_url' };
  }
  let parsed;
  try {
    parsed = new URL(url);
  } catch (_e) {
    return { status: 'invalid', type: 'url', raw: url, error: 'invalid_url' };
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { status: 'invalid', type: 'url', raw: url, error: 'unsupported_protocol' };
  }

  // Reference options to satisfy strict linters that flag unused params (no-op).
  void options;

  return {
    status: 'mcp_handoff',
    type: 'url',
    url,
    primaryTool: 'firecrawl_firecrawl_scrape',
    primaryArgs: { url, formats: ['markdown'], onlyMainContent: true },
    fallbackTool: 'firecrawl_firecrawl_search',
    fallbackArgs: { query: url, limit: 5 },
  };
}

const DEFAULT_VAULT_ROOT = '/Users/dangtongbyun/Library/Mobile Documents/iCloud~md~obsidian/Documents/dangtong-note';

/**
 * Parse a wikilink string into its note name (stripping #section and |alias).
 * @param {string} rawLine - e.g. "[[Note]]", "[[Note#Sec|Display]]", "[[03-Projects/Foo/bar]]"
 * @returns {string|null} the note name (without .md), or null if malformed
 */
function parseWikilinkTarget(rawLine) {
  const m = rawLine.trim().match(/^\[\[([^\]|#]+)(?:#[^\]|]+)?(?:\|[^\]]+)?\]\]$/);
  if (!m) return null;
  return m[1].trim();
}

/**
 * Recursively search a directory for a file named `<noteName>.md`.
 * Returns ALL matches (caller decides ambiguity policy).
 * @param {string} root
 * @param {string} noteName - without .md extension
 * @returns {string[]} absolute paths
 */
function searchVaultForNote(root, noteName) {
  const targetFilename = noteName + '.md';
  const matches = [];
  if (!fs.existsSync(root)) return matches;
  let entries;
  try {
    entries = fs.readdirSync(root, { withFileTypes: true, recursive: true });
  } catch (_e) {
    return matches;
  }
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    if (entry.name !== targetFilename) continue;
    // entry.parentPath is Node 20+, fall back to entry.path for older versions
    const dir = entry.parentPath || entry.path || root;
    matches.push(path.join(dir, entry.name));
  }
  return matches;
}

/**
 * Resolve an Obsidian wikilink to an absolute filesystem path inside the vault.
 * @param {string} rawLine - e.g. "[[Note]]"
 * @param {{vaultRoot?: string}} [options]
 * @returns {{status: string, resolvedPath?: string, query?: string, error?: string, raw?: string, warnings?: string[]}}
 */
function resolveWikilink(rawLine, options) {
  const opts = options || {};
  const vaultRoot = opts.vaultRoot || DEFAULT_VAULT_ROOT;

  const target = parseWikilinkTarget(rawLine);
  if (target === null) {
    return { status: 'invalid', error: 'malformed_wikilink', raw: rawLine };
  }

  // Safety: reject absolute paths or parent traversal in the target
  if (target.startsWith('/') || target.includes('..')) {
    return { status: 'invalid', error: 'unsafe_target', raw: rawLine, query: target };
  }

  // Slash-containing target → direct relative path under vaultRoot
  if (target.includes('/')) {
    const direct = path.join(vaultRoot, target + '.md');
    if (fs.existsSync(direct)) {
      return { status: 'ok', resolvedPath: direct, query: target };
    }
    return { status: 'not_found', query: target };
  }

  // Plain note name → recursive search
  const matches = searchVaultForNote(vaultRoot, target);
  if (matches.length === 0) {
    return { status: 'not_found', query: target };
  }
  const result = { status: 'ok', resolvedPath: matches[0], query: target };
  if (matches.length > 1) {
    result.warnings = ['ambiguous_match', ...matches.slice(1)];
  }
  return result;
}

/**
 * Top-level entry point: parse a resources.md file and load every entry via the
 * appropriate type-specific loader. Never throws — every result is structured.
 *
 * @param {string} resourcesPath - absolute path to a resources.md file
 * @param {{vaultRoot?: string, projectDir?: string, silent?: boolean}} [options]
 * @returns {Array<object>} per-entry results with `raw`, `lineNumber`, plus type-specific fields
 */
function loadAll(resourcesPath, options) {
  const opts = options || {};
  const silent = opts.silent === true;
  const vaultRoot = opts.vaultRoot;
  const projectDir = opts.projectDir || findProjectRoot(path.dirname(resourcesPath));

  const entries = parseResourcesFile(resourcesPath);
  const results = [];

  for (const entry of entries) {
    let result;
    switch (entry.type) {
      case 'markdown':
        result = loadMarkdown(entry.raw);
        break;
      case 'wikilink': {
        const wl = resolveWikilink(entry.raw, { vaultRoot });
        if (wl.status === 'ok') {
          // Pipe through loadMarkdown so consumer gets text content
          const md = loadMarkdown(wl.resolvedPath);
          result = Object.assign({}, md, {
            type: 'wikilink',
            query: wl.query,
            resolvedPath: wl.resolvedPath,
          });
          if (wl.warnings) result.warnings = (result.warnings || []).concat(wl.warnings);
        } else {
          result = Object.assign({ type: 'wikilink' }, wl);
        }
        break;
      }
      case 'pdf':
      case 'pptx':
      case 'docx':
        result = loadDocument(entry.raw, entry.type);
        break;
      case 'image':
        result = loadImage(entry.raw);
        break;
      case 'recording':
        result = loadRecording(entry.raw, { projectDir });
        break;
      case 'url':
        result = loadUrl(entry.raw);
        break;
      case 'unknown':
      default:
        result = {
          status: 'unknown_type',
          type: 'unknown',
          raw: entry.raw,
          error: 'unknown_type',
        };
        break;
    }

    // Attach metadata
    result.raw = entry.raw;
    result.lineNumber = entry.lineNumber;
    results.push(result);

    // Warn policy
    if (!silent) {
      if (result.status === 'missing') {
        console.warn('[resources] missing: ' + (result.path || result.raw));
      } else if (result.status === 'unknown_type' || result.status === 'invalid') {
        console.warn('[resources] ' + result.status + ': ' + (result.error || result.raw));
      } else if (result.status === 'transcribe_pending') {
        console.warn('[resources] transcribe pending: ' + (result.path || result.raw));
      }
    }
  }

  return results;
}

module.exports = {
  detectType,
  parseResourcesFile,
  getResourcesPath,
  findProjectRoot,
  loadMarkdown,
  loadDocument,
  loadImage,
  loadRecording,
  loadUrl,
  resolveWikilink,
  loadAll,
};
