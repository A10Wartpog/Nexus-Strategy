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
