#!/usr/bin/env python3
from __future__ import annotations

import argparse
import datetime as dt
import html
import json
from pathlib import Path
from typing import Any


SEVERITIES = ["Critical", "High", "Medium", "Low", "Info"]


def esc(value: Any) -> str:
    return html.escape("" if value is None else str(value), quote=True)


def as_list(value: Any) -> list[Any]:
    return value if isinstance(value, list) else []


def as_dict(value: Any) -> dict[str, Any]:
    return value if isinstance(value, dict) else {}


def severity_counts(findings: list[dict[str, Any]]) -> dict[str, int]:
    counts = {severity: 0 for severity in SEVERITIES}
    for finding in findings:
        severity = str(finding.get("severity", "Info")).title()
        counts[severity if severity in counts else "Info"] += 1
    return counts


def score_class(score: int) -> str:
    if score >= 85:
        return "good"
    if score >= 65:
        return "warn"
    return "bad"


def pct(value: Any) -> str:
    try:
        return f"{float(value):.1f}%"
    except (TypeError, ValueError):
        return "n/a"


def render_kpis(metrics: dict[str, Any], counts: dict[str, int]) -> str:
    cards = [
        ("Markdown", metrics.get("markdown_files", "n/a"), "notes"),
        ("Non-Markdown", metrics.get("non_markdown_files", "n/a"), "files"),
        ("No Wikilink", metrics.get("wikilink_free_ratio", "n/a"), "ratio"),
        ("Broken Links", metrics.get("broken_wikilinks", "n/a"), "links"),
        ("Orphans", metrics.get("orphan_notes", "n/a"), "notes"),
        ("Missing Frontmatter", metrics.get("missing_frontmatter", "n/a"), "notes"),
        ("Unreferenced Attachments", metrics.get("unreferenced_attachments", "n/a"), "files"),
        ("Open Todos", metrics.get("old_unchecked_todos", "n/a"), "tasks"),
    ]
    severity_cards = [(f"{name} Findings", value, "issues") for name, value in counts.items()]
    html_cards = []
    for label, value, hint in cards + severity_cards:
        html_cards.append(
            f"""
            <article class="kpi-card">
              <span class="kpi-label">{esc(label)}</span>
              <strong>{esc(value)}</strong>
              <small>{esc(hint)}</small>
            </article>
            """
        )
    return "\n".join(html_cards)


def render_findings(findings: list[dict[str, Any]]) -> str:
    sections = []
    for severity in SEVERITIES:
        rows = [f for f in findings if str(f.get("severity", "Info")).title() == severity]
        if not rows:
            body = '<p class="empty">No findings.</p>'
        else:
            body = "".join(
                f"""
                <article class="finding {esc(severity.lower())}">
                  <div class="finding-head">
                    <span class="badge {esc(severity.lower())}">{esc(severity)}</span>
                    <h3>{esc(row.get('title', 'Untitled finding'))}</h3>
                  </div>
                  <dl>
                    <dt>Evidence</dt><dd>{esc(row.get('evidence', ''))}</dd>
                    <dt>Impact</dt><dd>{esc(row.get('impact', ''))}</dd>
                    <dt>Recommendation</dt><dd>{esc(row.get('recommendation', ''))}</dd>
                    <dt>Path</dt><dd><code>{esc(row.get('path', ''))}</code></dd>
                  </dl>
                </article>
                """
                for row in rows
            )
        sections.append(
            f"""
            <section class="severity-section" aria-labelledby="severity-{esc(severity.lower())}">
              <h2 id="severity-{esc(severity.lower())}">{esc(severity)}</h2>
              {body}
            </section>
            """
        )
    return "\n".join(sections)


def render_table(title: str, rows: dict[str, Any]) -> str:
    if not rows:
        return f"<section class=\"panel\"><h2>{esc(title)}</h2><p class=\"empty\">No data.</p></section>"
    body = "".join(
        f"<tr><th scope=\"row\">{esc(key)}</th><td>{esc(value)}</td></tr>"
        for key, value in rows.items()
    )
    return f"""
    <section class="panel">
      <h2>{esc(title)}</h2>
      <table>
        <caption>{esc(title)}</caption>
        <tbody>{body}</tbody>
      </table>
    </section>
    """


def render_list(title: str, values: list[Any]) -> str:
    if not values:
        return f"<section class=\"panel\"><h2>{esc(title)}</h2><p class=\"empty\">No data.</p></section>"
    items = "".join(f"<li>{esc(value)}</li>" for value in values)
    return f"<section class=\"panel\"><h2>{esc(title)}</h2><ol>{items}</ol></section>"


def render(data: dict[str, Any]) -> str:
    findings = [as_dict(item) for item in as_list(data.get("findings"))]
    counts = severity_counts(findings)
    metrics = as_dict(data.get("metrics"))
    score = int(data.get("health_score", 0) or 0)
    generated_at = data.get("generated_at") or dt.datetime.now().strftime("%Y-%m-%d %H:%M")
    title = data.get("title", "Vault Audit Report")
    vault = data.get("vault", "Unknown vault")
    summary = data.get("summary", "No executive summary provided.")
    score_label = score_class(score)

    return f"""<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{esc(title)}</title>
  <style>
    :root {{
      --bg: #f7f3ea;
      --paper: #fffaf0;
      --ink: #17201a;
      --muted: #667064;
      --line: #dfd4bf;
      --accent: #1f7a5a;
      --accent-2: #b46a28;
      --critical: #9f1d35;
      --high: #c54f22;
      --medium: #b78313;
      --low: #356d9a;
      --info: #5f6673;
      --good: #1f7a5a;
      --warn: #b78313;
      --bad: #9f1d35;
      --radius: 18px;
      --shadow: 0 22px 60px rgba(37, 28, 16, .13);
      font-family: ui-serif, Georgia, Cambria, "Times New Roman", serif;
    }}
    * {{ box-sizing: border-box; }}
    body {{
      margin: 0;
      background:
        radial-gradient(circle at top left, rgba(31, 122, 90, .18), transparent 32rem),
        linear-gradient(135deg, #fbf7ee, var(--bg));
      color: var(--ink);
      line-height: 1.55;
    }}
    .wrap {{ max-width: 1180px; margin: 0 auto; padding: 40px 22px; }}
    header.hero {{
      display: grid;
      grid-template-columns: 1.5fr .8fr;
      gap: 24px;
      align-items: stretch;
      margin-bottom: 24px;
    }}
    .hero-main, .score-card, .panel, .kpi-card, .finding {{
      background: rgba(255, 250, 240, .86);
      border: 1px solid var(--line);
      border-radius: var(--radius);
      box-shadow: var(--shadow);
    }}
    .hero-main {{ padding: 34px; }}
    .eyebrow {{ color: var(--accent); font-weight: 800; letter-spacing: .12em; text-transform: uppercase; }}
    h1 {{ margin: 8px 0 12px; font-size: clamp(2.2rem, 6vw, 5rem); line-height: .92; letter-spacing: -.05em; }}
    h2 {{ margin: 0 0 14px; font-size: 1.25rem; }}
    h3 {{ margin: 0; font-size: 1rem; }}
    .meta {{ color: var(--muted); display: flex; flex-wrap: wrap; gap: 10px 18px; }}
    .score-card {{ padding: 30px; display: grid; place-items: center; text-align: center; }}
    .score {{ font-size: clamp(4rem, 11vw, 8rem); line-height: .85; font-weight: 900; letter-spacing: -.08em; }}
    .score.good {{ color: var(--good); }} .score.warn {{ color: var(--warn); }} .score.bad {{ color: var(--bad); }}
    .summary {{ font-size: 1.12rem; max-width: 75ch; }}
    .grid {{ display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; margin: 22px 0; }}
    .kpi-card {{ padding: 18px; }}
    .kpi-label {{ display: block; color: var(--muted); font-size: .82rem; text-transform: uppercase; letter-spacing: .06em; }}
    .kpi-card strong {{ display: block; font-size: 2rem; letter-spacing: -.04em; margin: 4px 0; }}
    .kpi-card small {{ color: var(--muted); }}
    .panel {{ padding: 24px; margin: 18px 0; }}
    .severity-section {{ margin-top: 28px; }}
    .finding {{ padding: 20px; margin: 12px 0; box-shadow: none; }}
    .finding-head {{ display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }}
    .badge {{ display: inline-flex; border-radius: 999px; padding: 5px 10px; color: white; font-size: .78rem; font-weight: 800; }}
    .badge.critical {{ background: var(--critical); }} .badge.high {{ background: var(--high); }} .badge.medium {{ background: var(--medium); }} .badge.low {{ background: var(--low); }} .badge.info {{ background: var(--info); }}
    dl {{ display: grid; grid-template-columns: 150px 1fr; gap: 8px 14px; margin: 0; }}
    dt {{ color: var(--muted); font-weight: 800; }} dd {{ margin: 0; }}
    code {{ background: #efe6d4; border-radius: 7px; padding: 2px 6px; }}
    table {{ width: 100%; border-collapse: collapse; overflow: hidden; }}
    caption {{ text-align: left; color: var(--muted); margin-bottom: 8px; }}
    th, td {{ border-bottom: 1px solid var(--line); padding: 10px 8px; text-align: left; vertical-align: top; }}
    th {{ width: 34%; }}
    .empty {{ color: var(--muted); font-style: italic; }}
    footer {{ margin-top: 36px; color: var(--muted); font-size: .92rem; }}
    @media (max-width: 850px) {{ header.hero {{ grid-template-columns: 1fr; }} .grid {{ grid-template-columns: repeat(2, minmax(0, 1fr)); }} dl {{ grid-template-columns: 1fr; }} }}
    @media (max-width: 560px) {{ .grid {{ grid-template-columns: 1fr; }} .hero-main, .score-card, .panel {{ padding: 20px; }} }}
    @media print {{ body {{ background: white; }} .wrap {{ padding: 0; }} .hero-main, .score-card, .panel, .kpi-card, .finding {{ box-shadow: none; break-inside: avoid; }} }}
  </style>
</head>
<body>
  <div class="wrap">
    <header class="hero">
      <section class="hero-main">
        <span class="eyebrow">Vault Audit</span>
        <h1>{esc(title)}</h1>
        <p class="summary">{esc(summary)}</p>
        <div class="meta">
          <span>Vault: <code>{esc(vault)}</code></span>
          <span>Generated: {esc(generated_at)}</span>
        </div>
      </section>
      <aside class="score-card" aria-label="Health score">
        <span class="eyebrow">Health Score</span>
        <strong class="score {esc(score_label)}">{esc(score)}</strong>
        <span>/ 100</span>
      </aside>
    </header>

    <main>
      <section class="grid" aria-label="Audit metrics">
        {render_kpis(metrics, counts)}
      </section>

      {render_table('Metrics', metrics)}
      {render_list('Rule Sources', as_list(data.get('rule_sources')))}
      {render_findings(findings)}
      {render_list('Recommended Actions', as_list(data.get('recommended_actions')))}
      {render_list('Commands Used', as_list(data.get('commands_used')))}
    </main>

    <footer>
      <p>Privacy note: credential-like values and private contents must be summarized, not exposed. This report is standalone and uses no external network resources.</p>
    </footer>
  </div>
</body>
</html>
"""


def sample_data() -> dict[str, Any]:
    return {
        "title": "Vault Audit Report",
        "vault": "/mnt/c/yeong-brain",
        "generated_at": dt.datetime.now().strftime("%Y-%m-%d %H:%M"),
        "health_score": 82,
        "summary": "Vault structure is mostly healthy, with several metadata and link hygiene issues to review.",
        "metrics": {
            "markdown_files": 120,
            "non_markdown_files": 32,
            "wikilink_free_ratio": pct(18.4),
            "broken_wikilinks": 3,
            "orphan_notes": 9,
            "missing_frontmatter": 7,
            "unreferenced_attachments": 4,
            "old_unchecked_todos": 11,
        },
        "rule_sources": ["AGENTS.md", "05-자료/schema/lint-rules.md"],
        "findings": [
            {
                "severity": "High",
                "title": "Attachments outside approved folder",
                "evidence": "4 binary files are outside 99-첨부파일.",
                "impact": "Attachment policy is inconsistent and future cleanup becomes harder.",
                "recommendation": "Review and move only after user approval.",
                "path": "03-프로젝트/example/image.png",
            }
        ],
        "recommended_actions": ["Resolve High findings first.", "Review orphan notes before moving or deleting anything."],
        "commands_used": ["rg --files <vault-root> -g '*.md'"],
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Render vault audit HTML report from JSON.")
    parser.add_argument("input", nargs="?", help="Path to audit JSON data.")
    parser.add_argument("output", nargs="?", default="audit-report.html", help="Output HTML path.")
    parser.add_argument("--sample", action="store_true", help="Render sample data for smoke testing.")
    args = parser.parse_args()

    if args.sample:
        data = sample_data()
        if args.input and args.output == "audit-report.html":
            args.output = args.input
    else:
        if not args.input:
            parser.error("input JSON is required unless --sample is used")
        data = json.loads(Path(args.input).read_text(encoding="utf-8"))

    output = Path(args.output)
    output.write_text(render(as_dict(data)), encoding="utf-8")
    print(output)


if __name__ == "__main__":
    main()
