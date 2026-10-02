---
created: 2026-05-25
tags:
  - runbook
  - git
  - redhat-slide
  - safety
---

# Git Sync Runbook — redhat-slide-skill (standalone) + redhat-slide-team (archived reference)

This runbook covers safe inspection, sync, tagging, and rollback procedures for the two repositories backing the `redhat-slide` skill family.

- **Skill repo** (`SKILL_ROOT`): `/Users/dangtongbyun/Obsidian/dangtong-note/00-System/agents/redhat-slide-skill`
- **Team repo** (`TEAM_ROOT`, **archived 2026-05-25**, read-only reference): `/Users/dangtongbyun/Obsidian/dangtong-note/00-System/agents/redhat-slide-team`
- **Remote**: `https://github.com/dangtong76/redhat-slide-agent.git`

> [!danger] Hard rules (from global AGENTS.md)
> - **사용자 승인 없이 push 금지** (do not push without explicit user approval).
> - `git push --force`, `git push -f`, `--force-with-lease`, `git reset --hard` against pushed history are **prohibited** unless the user explicitly requests them in the current turn.
> - Secrets, `.env`, credentials, API keys must never be committed.
> - This runbook is **inspection and procedure documentation**. It does NOT authorise running any of these commands automatically.

## 1. Pre-flight inspection (read-only, always safe)

Run these in the target repo before any sync work. They are read-only and require no approval.

```bash
# 1. Working tree state
git status

# 2. Current branch and tracking
git branch -vv
git rev-parse --abbrev-ref HEAD

# 3. Recent history (local)
git log --oneline -20
git log --oneline --decorate --graph -20

# 4. Tags (release / safety markers)
git tag --list --sort=-creatordate | head -20
git tag --list 'safety-*' --sort=-creatordate

# 5. Remote configuration
git remote -v
git remote show origin

# 6. Divergence vs remote (after a fetch — fetch is read-only and safe)
git fetch --all --tags --prune
git log --oneline HEAD..origin/main
git log --oneline origin/main..HEAD
```

### Inspection checklist

- [ ] `git status` shows clean working tree (or only expected modifications).
- [ ] Current branch matches the intended one (usually `main`).
- [ ] No unexpected untracked files (especially `.env`, `*.key`, large binaries).
- [ ] Last commit hash matches the inherited wisdom in the task brief.
- [ ] `origin` URL is the expected `https://github.com/dangtong76/redhat-slide-agent.git`.
- [ ] No unintended divergence between local `HEAD` and `origin/main`.

> [!note] Order matters
> Always inspect in this order: **status → branch → log → remote**. Skipping `status` first risks acting on a dirty tree.

## 2. Secrets and large-binary detection

Before any sync action, scan staged/working changes:

```bash
# Look for likely secrets in modified or untracked files
git status --porcelain | awk '{print $2}' | xargs -I{} grep -lE \
  '(api[_-]?key|secret|password|token|BEGIN [A-Z ]*PRIVATE KEY)' {} 2>/dev/null

# Large files (>1 MB) staged or untracked
git ls-files -mo --exclude-standard | xargs -I{} du -h {} 2>/dev/null | awk '$1 ~ /M|G/'
```

If anything suspicious appears:

1. **Stop.** Do not stage, commit, or push.
2. Report to the user with file paths and matched patterns.
3. Wait for explicit instruction (move to ignore, scrub, or abort).

`.pptx` outputs in `dist/` and rendered assets under `gallery/` are typically expected; flag anything else over 5 MB.

## 3. Safety tag — before any history-touching action

Before any operation that *could* rewrite or fast-forward history, create a **safety tag** on the current `HEAD`. This is the documented rollback anchor.

> [!warning] Approval gate
> Creating a local tag is harmless, but **pushing it requires user approval**. Always ask before `git push origin <tag>`.

```bash
# 1. Propose a name (do not execute without approval for push)
TAG="safety-$(date -u +%Y%m%dT%H%M%SZ)"
echo "Proposed safety tag: $TAG at $(git rev-parse --short HEAD)"

# 2. Create the local tag (safe — local-only)
git tag -a "$TAG" -m "Safety snapshot before sync on $(date -u +%FT%TZ)"

# 3. Verify
git tag --list "$TAG"
git show --stat "$TAG" | head -20

# 4. ONLY AFTER USER APPROVAL — push the tag to origin
# git push origin "$TAG"
```

Naming convention: `safety-YYYYMMDDTHHMMSSZ` (UTC, sortable). One tag per sync attempt.

## 4. Sync from remote (`--ff-only` only)

The only authorised pull mode is **fast-forward only**. This refuses to merge or rebase silently and surfaces divergence as an error instead of producing surprise merge commits.

```bash
# Always fetch first (read-only)
git fetch --all --tags --prune

# Inspect what would be applied
git log --oneline HEAD..origin/main

# Pull — fast-forward only, never merge, never rebase
git pull --ff-only origin main
```

> [!important] `--ff-only` is mandatory
> Never use bare `git pull`, `git pull --rebase`, or `git merge origin/main` in this workflow. If `--ff-only` fails, the branches have diverged — **stop and report**, do not try to "fix" it with a merge or rebase.

### If `--ff-only` fails

1. Report the divergence to the user (`git log` outputs from §1, step 6).
2. Do not attempt `git reset --hard origin/main` to "force" the sync.
3. Do not attempt `git rebase origin/main` without explicit approval.
4. Wait for instructions.

## 5. Push to remote (approval-gated)

> [!danger] Never push without explicit user approval
> - No `git push` without the user saying "push it" (or equivalent) in the current turn.
> - **Force push is forbidden** in this workflow: no `git push --force`, no `git push -f`, no `git push --force-with-lease` unless the user explicitly types one of those flags.
> - Pushing to `main` is gated on a green local QA run (see `redhat-slide-qa`).

Standard, approved push:

```bash
# Sanity check first
git status
git log --oneline origin/main..HEAD

# Plain push only — never --force, never --force-with-lease
git push origin main
```

If the push is rejected as non-fast-forward, **stop**. Do not retry with force. Re-run §1 inspection and report.

## 6. Rollback procedure (tag-based)

If a sync or commit needs to be undone, roll back to the most recent safety tag from §3.

> [!danger] `git reset --hard` is dangerous
> `git reset --hard` discards uncommitted changes and rewrites the branch pointer. It is **only allowed with explicit user approval** and only against a tag the user has confirmed. Never use it to "resolve" a divergence.

### Local rollback (safer path, preferred)

```bash
# 1. Identify the safety tag
git tag --list 'safety-*' --sort=-creatordate | head -5

# 2. Inspect what the rollback would change
SAFETY_TAG=safety-YYYYMMDDTHHMMSSZ
git log --oneline "$SAFETY_TAG"..HEAD
git diff --stat "$SAFETY_TAG" HEAD

# 3. PREFERRED — create a revert commit (preserves history, no force push needed)
git revert --no-commit "$SAFETY_TAG"..HEAD
git commit -m "Revert to $SAFETY_TAG"

# 4. ALTERNATIVE (LOCAL ONLY, requires approval) — hard reset
# git reset --hard "$SAFETY_TAG"
```

### Remote rollback

Remote rollback effectively requires a force push (or a revert commit that is then pushed normally).

- **Preferred**: push the revert commit from step 3 with a plain `git push origin main` (fast-forward, no force).
- **Hard reset path**: requires `git push --force-with-lease origin main`, which is **forbidden** by global rules unless the user explicitly authorises it for this exact rollback.

Document the decision and the user approval in the session before any forceful action.

## 7. Cross-repo coordination (skill ↔ team)

The skill repo (`redhat-slide-skill`) documents *how* to build decks; the team repo (this repo) is *where* decks live and where `engine/html2pptx.js` is treated as a black box.

- Tag both repos with matching `safety-*` tags when doing a coordinated change.
- Update `redhat-slide-skill` first, run `redhat-slide-qa` against the team repo, then propose a team-repo commit.
- Never modify `engine/html2pptx.js` from this workflow.

## 8. Quick command index

| Purpose | Command | Safe without approval? |
|---|---|---|
| Working tree state | `git status` | Yes |
| Branch info | `git branch -vv` | Yes |
| Recent commits | `git log --oneline -20` | Yes |
| List tags | `git tag --list --sort=-creatordate` | Yes |
| Remote config | `git remote -v` | Yes |
| Fetch updates | `git fetch --all --tags --prune` | Yes |
| Compare vs remote | `git log HEAD..origin/main` | Yes |
| Create local tag | `git tag -a safety-... -m "..."` | Yes (local only) |
| Push tag | `git push origin <tag>` | **No — needs approval** |
| Pull (only mode) | `git pull --ff-only origin main` | **No — needs approval** |
| Push branch | `git push origin main` | **No — needs approval** |
| Revert range | `git revert --no-commit A..B` | **No — needs approval** |
| Hard reset | `git reset --hard <tag>` | **No — forbidden by default** |
| Force push | `git push --force*` | **No — forbidden by default** |

## 9. Failure modes and responses

| Symptom | Response |
|---|---|
| `git status` shows unexpected modifications | Stop. Report to user. Do not stash, do not discard. |
| Untracked `.env` / key / token file | Stop. Report path + matched pattern. Do not stage. |
| `--ff-only` pull rejected | Stop. Report divergence. Do not merge/rebase/reset. |
| Push rejected (non-fast-forward) | Stop. Re-run §1 inspection. Do not retry with force. |
| Missing safety tag for a rollback request | Stop. Ask user which commit hash is the desired anchor. |
| `engine/html2pptx.js` shows as modified | Stop. Discarding requires approval. The engine is a black box. |

## 10. Out of scope for this runbook

- Branch creation, PR workflow, code review — handled in the team repo's own conventions.
- `git rebase -i`, autosquash, history rewriting — not used in this workflow.
- Submodules — neither repo uses them currently.

> [!note] This file is documentation only
> No automated agent should execute the push, pull, reset, or force commands listed here without an explicit, in-turn user instruction.
