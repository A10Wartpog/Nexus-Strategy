# Nexus Strategy Showcase

## Context
- Fictional marketing agency showcase site in Romanian; prompts/comments in English.
- Smooth-scroll choreography uses Lenis + GSAP (ScrollTrigger); prioritize cleanup, frame pacing, and zero layout shift.

## Rules
- Edit only files relevant to the task; do not add dependencies or extra sections unless requested.
- Keep Romanian UI copy verbatim unless asked to rewrite; preserve diacritics.
- Sync Lenis RAF with GSAP ticker and dispose/revert triggers on unmount/route change.
- Respect `prefers-reduced-motion` and keep layout/CLS stable across breakpoints.
- Interview the user about ANYTHING that is not clear before acting; do not fill gaps with assumptions.
- Report exact verification outputs.

## Avoid
- Unrequested abstractions, decorative widgets, or speculative refactors.
- Broad repo scans when `@file` paths are known.

## Codebase Navigation (Graphify — Token-Saving Protocol)

This repository uses a local Graphify AST graph (`graphify-out/graph.json`) for architectural lookup. Follow these rules strictly to minimize token usage without losing accuracy:

### 1. Query the Graph First (Before Broad Grep/Glob)
- **Known symbol, component, route, or API handler:** Run `graphify explain "<SymbolName>"` to locate its file, callers, and dependencies.
- **Tracing data flow or request lifecycle (e.g., UI component → API route → DB/service):** Run `graphify path "<SourceNode>" "<TargetNode>"` or `graphify query "<question>" --dfs --budget 1500`.
- **Broad feature or cross-module exploration:** Run `graphify query "<keywords>" --budget 1500` first to identify the 2–4 relevant files before opening anything.
- **Skip the graph when:** You already have the exact file path, are checking static configs/styles (`.json`, `.yml`, `.css`, `.env`), or are working on a tiny isolated snippet.

### 2. Protect Context Size (Hard Prohibitions)
- **NEVER** read or dump `graphify-out/graph.json` into context.
- **DO NOT** read `graphify-out/GRAPH_REPORT.md` on routine tasks (only read it if explicitly asked for a full-repo architectural audit).
- Keep `graphify query` calls scoped with `--budget 1500` (or lower) so traversal results stay compact.

### 3. Preserve Code Quality Before Editing
- Treat the graph strictly as a **pointer index**, not a substitute for source code.
- Once `query`, `path`, or `explain` identifies the target files, **always `Read` those exact source files** in full (or around the relevant functions) before proposing or writing code changes.

### 4. Keeping the Graph Fresh (Zero-Token AST Mode)
- If the graph is missing or stale after major refactors, rebuild locally with **zero LLM tokens**:
  `graphify extract . --code-only && graphify cluster-only . --no-viz`
- For incremental refreshes after commits, run:
  `graphify update .`
