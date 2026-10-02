---
name: targeted-file-reading
description: Use this skill whenever the task requires reading Markdown, HTML, SQL, code, config, API specs, ERD documents, or other repository files. First locate only the relevant sections with search tools such as rg, file listing, headings, symbols, and line ranges. Avoid reading entire large files unless the task truly requires full-document review.
---

# Targeted File Reading

## Goal

Minimize context and token usage when inspecting repository files. Do not open or paste whole files by default. Build a small evidence set first, then read only the matching sections needed for the task.

## Trigger

Use this skill for any task that says or implies:

- read, inspect, check, compare, summarize, analyze, verify, update, fix, implement from document, use the API spec, use the ERD, use the MD file, use the HTML file, use the SQL file, or look at project files
- work involving `.md`, `.html`, `.sql`, `.java`, `.xml`, `.yml`, `.yaml`, `.properties`, `.json`, `.toml`, `.gradle`, `.xlsx`-derived text, docs, specs, ERDs, README, AGENTS.md, or large generated files

Do not use this skill when the user explicitly asks for a full-document read-through or when the file is very small and the whole content is clearly needed.

## Core rule

Before reading a file fully, answer these questions:

1. What exact information is needed?
2. Which files are likely to contain it?
3. Which keywords, headings, class names, table names, URLs, or identifiers can locate it?
4. What is the smallest line range that proves the answer or enables the edit?

If the answer is not clear, perform a broad file inventory first, then targeted search.

## Preferred workflow

### 1. Inventory before opening files

Use fast file discovery first.

```bash
rg --files
rg --files | rg '\.(md|html|sql|java|xml|yml|yaml|properties|json|toml|gradle)$'
```

For a large repo, narrow by likely directories.

```bash
rg --files docs src/main resources database db sql
```

If those directories do not exist, fall back to `rg --files` and infer the structure.

### 2. Search by precise terms

Search for headings, API IDs, table names, class names, field names, route paths, error codes, or Korean logical names.

```bash
rg -n "API-CALC-001|/api/v1/calculations/addition|RESULT_OVERFLOW" .
rg -n "CREATE TABLE|MEMBER|BOOK|RENTAL|PASSWORD_RESET" .
rg -n "^#{1,6} |<h[1-6]|id=\"|class .*Controller|@RequestMapping|@GetMapping|@PostMapping" .
```

Use case-insensitive search when naming may vary.

```bash
rg -ni "book_title|title|isbn|created_at|updated_at" .
```

### 3. Read only nearby line ranges

After finding a match, read a bounded range around it instead of the whole file.

```bash
sed -n '120,190p' path/to/file.md
sed -n '1,80p' path/to/file.md
```

For repeated sections, read each needed range separately and keep ranges small.

### 4. Use structure-aware shortcuts

For Markdown headings:

```bash
rg -n "^#{1,6} " path/to/file.md
```

For HTML headings and anchors:

```bash
rg -n "<h[1-6]|id=\"|<table|<tr|<th" path/to/file.html
```

For SQL DDL:

```bash
rg -n "CREATE TABLE|ALTER TABLE|CONSTRAINT|PRIMARY KEY|FOREIGN KEY|UNIQUE|CHECK" path/to/file.sql
```

For Java Spring projects:

```bash
rg -n "class .*Controller|@Controller|@RestController|@RequestMapping|@GetMapping|@PostMapping" src/main/java
rg -n "interface .*Repository|class .*Service|@Service|@Repository|@Mapper" src/main/java
```

### 5. Summarize evidence before editing

Before changing files, state the minimal evidence used:

```text
Found relevant evidence:
- path/to/file.md: lines 40-88 define the API endpoint.
- path/to/file.md: lines 120-170 define error codes.
- src/.../Controller.java: lines 15-45 contain the current route.

I will edit only the files directly affected by these findings.
```

Do not claim to have reviewed unrelated files.

### 6. Escalate only when needed

Read more of a file only if one of these is true:

- the local range refers to definitions elsewhere in the same file
- the task asks for consistency across the whole document
- multiple matches conflict and broader context is needed
- editing without broader context risks breaking structure

When escalating, explain why the extra read is necessary.

## Reading budget defaults

Use these defaults unless the task requires more:

| File type | First pass limit |
|---|---:|
| Markdown/spec docs | headings + 1 to 3 relevant sections |
| HTML docs | headings/table anchors + relevant table block |
| SQL DDL | target table block + related constraints/indexes |
| Java code | target class/method + imports + directly called method if needed |
| Config files | matching key block + nearby comments |
| Generated files | avoid full read; search anchors and line ranges only |

## Full-read exceptions

Full read is allowed when:

- the user explicitly requests full review or full summary
- the file is small enough that full read is cheaper than multiple searches
- the file is the primary source of truth and no reliable section boundary exists
- there are cross-document consistency requirements that cannot be verified with targeted ranges

Even then, prefer a staged read: headings/index first, then full read only if justified.

## Output expectations

When reporting back:

- say which files and sections were used
- distinguish confirmed facts from assumptions
- mention if only targeted sections were reviewed
- include exact file paths and line ranges when possible
- do not say “I read the whole file” unless that actually happened

## Safety rules

- Never read, print, summarize, or copy secret files such as `.env`, `auth.json`, credential caches, token files, or private key files unless the user explicitly asks for security triage; even then, do not reveal secret values.
- Do not include API keys, tokens, passwords, or credential values in summaries.
- Prefer `rg` over recursive `cat`, broad `find -exec cat`, or opening huge generated files.
