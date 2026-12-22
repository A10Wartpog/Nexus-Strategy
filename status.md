# Status: Nexus Strategy showcase

Handoff note for the next agent. Read `CLAUDE.md` first; its rules are binding (Romanian UI copy verbatim, no new dependencies or sections unless asked, sync Lenis with the GSAP ticker, respect `prefers-reduced-motion`, ask the user when unclear instead of assuming).

Stack: Next.js 16.5.3 (Turbopack), Tailwind v4 (tokens in `app/globals.css`), GSAP + ScrollTrigger, Lenis, three.js 0.188.

Last updated 2026-12-22.

## Sub pages: /servicii, /proiecte, /proces (12-22)

Newer than the sections below where they disagree.

- **Pages:** routes in `app/`, parts in `components/{servicii,proiecte,proces}/`, shared parts in `components/page/`, copy in `content/{servicii,proiecte,proces}.ts`. Home section titles and header links open them. Desktop only (1024px minimum).
- **Transition:** `components/motion/PageTransition.tsx`, a violet wipe coloured like the line art. The home loader plays only on a first visit or refresh.
- **Contact endings:** `components/page/CtaWaves.tsx`, the home closing waves gathering from four strands (Servicii), three (Proiecte), or through four knots (Proces). The user rejected light effects here.
- **3D:** `components/three/stage.ts` (one scene per sub page), `emblems.ts` (wheat, wheel, ridges). Shaders compile with `compileAsync`; the 3D library is fetched on idle.
- **Cache Components** keeps visited pages hidden in the DOM: look elements up only inside their own root.
- **Verified:** `tsc`, `lint`, `build` exit 0. Headless screenshots at 1024, 1280 and 1920 wide (software GL), before the last colour, wave route and loading changes: CLS 0, no overflow, no console errors.
- **Not checked:** the new transition colour, waves clear of text above 1024px, the loading changes in a browser, reduced motion across the finished pages, performance on real hardware.
- **Machine note:** the user's computer froze during repeated software-GL headless runs. Keep browser testing light and ask first.

## Site structure

Use the Graphify graph for lookups (`graphify explain` / `query`, see `CLAUDE.md`).

| Path | What |
|---|---|
| `app/layout.tsx` | Fonts, Header, `SmoothScroll` (no footer: removed 12-21 at the user's request) |
| `app/page.tsx` | Home: Loader, Hero, Manifest, Services, Projects, Process, ContactCta, plus `HomeScenes` and `GlassScene` |
| `app/contact/page.tsx` | Contact page: form, map iframe, fiber-optic background |
| `content/home.ts` | All Romanian copy |
| `components/motion/` | `SmoothScroll`, `Loader`, `HomeScenes` (DOM scroll animation), `GlassScene` (3D scene and its scroll choreography) |
| `components/three/` | `pyramid.ts` (logo geometry and letters), `liquid.ts` (liquid glass), `shapes.ts` (unused fallbacks: "NS" mark, torus knot) |
| `components/sections/` | One file per home section |
| `components/contact/` | `ContactForm`, `Select` |
| `components/` | `FiberNetwork`, `ProjectCover`, `Waves` |

## Milestones

| Date | Commit | What |
|---|---|---|
| 12-20 | `7d35c97`, `59fb15b` | Project guidelines, Next.js scaffold, static home layout |
| 12-20 | `4bde11e` | Violet theme, Lenis + GSAP scroll choreography |
| 12-20 | `2e51e2f` | Wordmark loader handing off to the hero intro |
| 12-20 | `fab8de2` | Line-art project covers |
| 12-20 | `0c02118` | Services: split sticky layout with scroll-driven focus and counter |
| 12-20 | `5984322` | Contact CTA and `/contact` page |
| 12-20/21 | `61a24b1`, `de2b63a` | Primary button restyle with gradient glow |
| 12-21 | `575bf3b` | Manifest words light up on scroll |
| 12-21 | `ae55d57` | 3D pyramid logo behind Manifest and Services |

## The 3D pyramid (latest work)

Based on the user's hand sketch: a four-sided pyramid sliced into bands, with NEXUS and STRATEGY as separate slices lettered on all four sides.

- **Visibility:** hidden in the Hero, fades in over the Manifest, fades out before Projects. Home page only. Nothing loads under reduced motion.
- **Look:** blank bands are liquid glass (rounded edges, refraction, rainbow fringes, slow ripple). They refract a backdrop drawn only into the refraction pass.
- **Manifest:** calm eased turns while centred, then it slides left into "Ce facem".
- **Services:** each of the 4 services has its own resting pose (`POSES` in `GlassScene.tsx`, degrees), eased in and out.

User's requirements, keep these when changing it:
- Never rest with all faces aligned.
- NEXUS and STRATEGY stay readable, about 10-15 degrees apart (`WORD_SKEW` is half the gap).
- Word slices and blank glass spin differently; blank bands spin together.
- Each service must end in a visibly different position.

Earlier logo attempts the user rejected: a plain "N" (looked like Netflix), frosted-looking glass.

## Closing waves (Cum lucrăm and contact CTA)

`components/ClosingWaves.tsx`, placed in the `[data-closing]` wrapper in `app/page.tsx`. The hero's wave lines return and gather, from the button end backwards, into one line that ends on "Scrie-ne" (`[data-closing-target]`).

User's choices: converging waves (not the pyramid or a static glow); scroll-driven with idle drift, no cursor reaction. The site already feels bloated to them, so keep it quiet.

The CTA section's top border was removed so the background runs through. Reduced motion shows the single gathered line.

Verified 12-21, committed in `69d8b8f`: `tsc`, `lint` and `build` exited 0. Headless Chrome at 1024x700, 1280x720 and 1920x1080: line ends within 0.35px of the button (0.22px after a live resize), CLS under 0.001 per size, drift runs on screen and stops off screen, "Proces" link and `/contact` round trip work, reduced motion static with no canvas. Console showed only software-GL "GPU stall due to ReadPixels" messages. Smoothness on real hardware not checked.

## Scroll snapping

`components/motion/snap.ts`, attached in `SmoothScroll.tsx`. Points are `[data-snap]` elements: Hero, Manifest, each service, Projects, Process, ContactCta (`end` = bottom of page).

User's requirement: snap when scrolling TO a point, never hold them when leaving it. So a point only pulls if it was ahead of where the wheel gesture started. `lenis/snap` was not used because it snaps to the nearest point in either direction. Wheel only; keyboard and scrollbar do not snap; off under reduced motion. The Manifest word lighting now ends at `center center` so the snapped view is fully lit.

Verified 12-21, committed in `69d8b8f`: `tsc`, `lint`, `build` exited 0. Headless Chrome at 1024, 1280 and 1920 wide: arrivals from both directions land on the point, one 100px notch away moves 100px, stops far from a point are left alone. Feel on a real mouse and trackpad not checked. `REACH` and `IDLE` in `snap.ts` tune it.

At 1280x720 Projects is taller than the screen: the snapped view shows title and covers, not the text below.

## Verification

For `ae55d57`: `npx tsc --noEmit`, `npm run lint` and `npm run build` exited 0. Headless Chrome screenshots at 1024x700 and 1280x720 showed the four service poses with readable words, and no console errors or warnings. Earlier in the work, `/contact` had no canvas, returning home gave exactly one, and reduced motion gave none.

The Claude in Chrome extension would not connect; screenshots came from a temporary script driving local Chrome.

Not checked:
- Motion smoothness and the ripple's performance on real hardware. The pyramid now redraws about 30 times a second while visible, even when idle.
- Services: "Servicii" nav link landing, CLS, and that dimming and the counter are off under reduced motion.

## Known quirks

- If the scroll jumps instantly upward past the services, the `01 / 04` counter and the pyramid pose keep the last service's state.
- The counter text is set via `textContent`, so a live reduced-motion flip can leave its last value until reload.
- In the Manifest, the slogan sits over the pyramid's lettering. Dimming it there was offered; the user has not asked for it.
- The contact form calls `preventDefault` and has no network request in the component.
- Git warns that LF will become CRLF on Windows; harmless.

## Git

Everything, including this file, is committed on `main` (user's request, 12-22). Not pushed: `origin/main` is at `69d8b8f`.
