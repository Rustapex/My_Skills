#!/usr/bin/env bash
# verify-all-decks.sh
# Classify all decks in a redhat-slide-team / redhat-slide-skill repo as green or broken.
# Fast-path: uses structural integrity + existing slides.pptx as the green signal.
# Full build is NOT performed here — that is reserved for Phase 4 (T6) with explicit user approval.
#
# Usage:
#   ./verify-all-decks.sh --repo=<path> --output=<json-path> [--themes-only]
#
# Output JSON keys:
#   repo, timestamp, green_decks, broken_decks, themes

set -euo pipefail

REPO=""
OUTPUT=""
THEMES_ONLY=0

for arg in "$@"; do
  case "$arg" in
    --repo=*)        REPO="${arg#*=}" ;;
    --output=*)      OUTPUT="${arg#*=}" ;;
    --themes-only)   THEMES_ONLY=1 ;;
    *) echo "unknown arg: $arg" >&2; exit 2 ;;
  esac
done

if [[ -z "$REPO" || -z "$OUTPUT" ]]; then
  echo "Usage: $0 --repo=<path> --output=<json-path> [--themes-only]" >&2
  exit 2
fi

if [[ ! -d "$REPO" ]]; then
  echo "REPO not found: $REPO" >&2
  exit 2
fi

PROJECTS_DIR="$REPO/projects"
TIMESTAMP="$(date -u +%Y-%m-%dT%H:%M:%SZ)"

THEMES_JSON='["redhat-enterprise","redhat-modern-dark","redhat-workshop","academic-paper","modern-minimal","editorial-dark","neon-terminal","paper-press"]'

green=()
broken_names=()
broken_errors=()

classify_standard() {
  # $1 = project root (has project.json or v*/project.json)
  local root="$1" name="$2"
  local versions
  versions=$(find "$root" -maxdepth 1 -mindepth 1 -type d -name 'v*' 2>/dev/null | sort)
  if [[ -z "$versions" ]]; then
    broken_names+=("$name")
    broken_errors+=("no version dir (v*)")
    return
  fi
  # Pick the latest version
  local latest
  latest=$(echo "$versions" | tail -1)
  local has_pptx=0 has_html=0 has_content=0
  [[ -f "$latest/slides.pptx" ]] && has_pptx=1
  [[ -d "$latest/html" ]] && [[ -n "$(ls "$latest/html"/slide*.html 2>/dev/null | head -1)" ]] && has_html=1
  [[ -f "$latest/content.md" ]] && has_content=1
  if (( has_pptx == 1 )); then
    green+=("$name")
  elif (( has_html == 1 && has_content == 1 )); then
    green+=("$name")  # buildable, not yet built
  else
    broken_names+=("$name")
    broken_errors+=("missing slides.pptx or html/+content.md in $(basename "$latest")")
  fi
}

classify_course() {
  # $1 = project root with course.json or workshop.json
  local root="$1" name="$2" kind="$3"
  local modules
  modules=$(find "$root" -maxdepth 1 -mindepth 1 -type d 2>/dev/null | grep -vE '/output$|/\.git$' | sort)
  if [[ -z "$modules" ]]; then
    broken_names+=("$name")
    broken_errors+=("$kind has no module dirs")
    return
  fi
  local module_count=0 ok_count=0
  for m in $modules; do
    local mname
    mname=$(basename "$m")
    # Some modules use v*/ inside, some have html/ directly
    local has_pptx=0 has_html=0 has_content=0
    if [[ -f "$m/slides.pptx" ]]; then has_pptx=1; fi
    if [[ -d "$m/html" ]] && [[ -n "$(ls "$m/html"/slide*.html 2>/dev/null | head -1)" ]]; then has_html=1; fi
    if [[ -f "$m/content.md" ]]; then has_content=1; fi
    # Check inside v*/
    if [[ -d "$m" ]]; then
      while IFS= read -r vdir; do
        [[ -z "$vdir" ]] && continue
        [[ -f "$vdir/slides.pptx" ]] && has_pptx=1
        [[ -d "$vdir/html" ]] && [[ -n "$(ls "$vdir/html"/slide*.html 2>/dev/null | head -1)" ]] && has_html=1
        [[ -f "$vdir/content.md" ]] && has_content=1
      done < <(find "$m" -maxdepth 1 -mindepth 1 -type d -name 'v*' 2>/dev/null)
    fi
    module_count=$((module_count+1))
    if (( has_pptx == 1 )) || (( has_html == 1 && has_content == 1 )); then
      ok_count=$((ok_count+1))
    fi
  done
  if (( module_count > 0 )) && (( ok_count == module_count )); then
    green+=("$name")
  elif (( ok_count > 0 )); then
    green+=("$name")  # partial: at least one module green
  else
    broken_names+=("$name")
    broken_errors+=("$kind has $module_count modules but none has slides.pptx or html/+content.md")
  fi
}

classify_one() {
  local root="$1"
  local name
  name=$(basename "$root")
  # skip non-directories and workspaces metadata file
  [[ ! -d "$root" ]] && return
  [[ "$name" == "_workspaces.json" ]] && return
  [[ "$name" == "_archive" ]] && return
  [[ "$name" == ".gitkeep" ]] && return

  if [[ -f "$root/course.json" ]]; then
    classify_course "$root" "$name" "course"
  elif [[ -f "$root/workshop.json" ]]; then
    classify_course "$root" "$name" "workshop"
  elif [[ -f "$root/project.json" ]] || ls "$root"/v* >/dev/null 2>&1; then
    classify_standard "$root" "$name"
  else
    broken_names+=("$name")
    broken_errors+=("no project.json / course.json / workshop.json")
  fi
}

if [[ "$THEMES_ONLY" == "1" ]]; then
  # themes-only: skip project classification
  :
else
  if [[ ! -d "$PROJECTS_DIR" ]]; then
    # No projects dir is allowed for a fresh skill repo
    :
  else
    while IFS= read -r entry; do
      [[ -z "$entry" ]] && continue
      classify_one "$entry"
    done < <(find "$PROJECTS_DIR" -maxdepth 1 -mindepth 1 2>/dev/null | sort)
  fi
fi

# Build JSON
{
  printf '{\n'
  printf '  "repo": "%s",\n' "$REPO"
  printf '  "timestamp": "%s",\n' "$TIMESTAMP"
  printf '  "themes": %s,\n' "$THEMES_JSON"
  printf '  "green_decks": ['
  local_first=1
  for g in "${green[@]:-}"; do
    [[ -z "$g" ]] && continue
    if [[ "$local_first" == "1" ]]; then
      printf '\n    "%s"' "$g"
      local_first=0
    else
      printf ',\n    "%s"' "$g"
    fi
  done
  if [[ "$local_first" == "0" ]]; then printf '\n  '; fi
  printf '],\n'
  printf '  "broken_decks": ['
  local_first=1
  i=0
  for n in "${broken_names[@]:-}"; do
    [[ -z "$n" ]] && continue
    err="${broken_errors[$i]:-unknown}"
    # escape double quotes in err
    err_esc=$(printf '%s' "$err" | sed 's/"/\\"/g')
    if [[ "$local_first" == "1" ]]; then
      printf '\n    {"name": "%s", "error": "%s"}' "$n" "$err_esc"
      local_first=0
    else
      printf ',\n    {"name": "%s", "error": "%s"}' "$n" "$err_esc"
    fi
    i=$((i+1))
  done
  if [[ "$local_first" == "0" ]]; then printf '\n  '; fi
  printf ']\n'
  printf '}\n'
} > "$OUTPUT"

# Sanity print
echo "verify-all-decks.sh complete"
echo "  repo:    $REPO"
echo "  output:  $OUTPUT"
echo "  green:   ${#green[@]}"
echo "  broken:  ${#broken_names[@]}"
