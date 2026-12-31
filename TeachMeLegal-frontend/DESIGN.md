# Teach Me Legal — Frontend Design System & Motion Specification

This document locks the visual, typographic, spatial, and motion architecture for `TeachMeLegal-frontend`. Every component and page must adhere to these tokens and rules.

---

## 1. Design System: Locked Colors, Fonts & Spacing

### Color Tokens & 60–30–10 Rule
All surfaces, typography, and accents follow a strict **60% Dominant / 30% Secondary / 10% Accent** ratio:

| Role | Share | Dark Mode (Default) | Light Mode | Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Dominant Surface** | **60%** | `#060B13` (`--bg-main`), `#04080E` (`--bg-section-dark`) | `#FBFAF7` (`--bg-main`), `#F5F3EC` (`--bg-section-dark`) | Page canvas, section backgrounds, negative space |
| **Secondary Surface & Text** | **30%** | `#0C1626` (`--bg-card`), `#0A1322` (`--secondary-navy`), `#F8FAFC` (`--text-heading`), `#CBD5E1` (`--text-body`), `#94A3B8` (`--text-muted`) | `#FFFFFF` (`--bg-card`), `#F7F5F0` (`--secondary-navy`), `#08111D` (`--text-heading`), `#334155` (`--text-body`), `#64748B` (`--text-muted`) | Cards, navbars, drawers, borders (`rgba(255,255,255,0.08)` / `rgba(15,23,42,0.08)`), body copy |
| **Accent (Champagne Gold)** | **10%** | `#D4AF37` (`--accent-gold`), `#E5C158` (`--accent-gold-hover`) | `#9A7214` (`--accent-gold-text`, WCAG AA on white), `#C59B27` (`--accent-gold-fill` for buttons/borders) | Primary CTAs, active nav states, editorial italics, 3D metallic highlights, focus rings |

> **Rule:** Never hardcode hex values in component CSS or inline `style={{}}` props. Every section—including `AppPromotion`—must consume CSS custom properties so Light/Dark mode transitions are 100% consistent.

### Locked Font Families (via `next/font/google`)
Load fonts in `src/app/layout.js` with `next/font/google` (no render-blocking `@import url(...)` in `globals.css`):
- **Display & Headings (`--font-heading`):** `Plus Jakarta Sans` (weights `600`, `700`, `800`)
- **Body & UI (`--font-body`):** `Inter` (weights `400`, `500`, `600`, `700`)
- **Editorial Serif Accent (`--font-serif-editorial`):** `Cormorant Garamond` (weights `600`, `700`, italic) — reserved strictly for `.serif-accent` / `.gold-highlight` emphasis words and legal maxims.
- **Monospace (`--font-mono`):** System monospace (`ui-monospace`, `SFMono-Regular`, `Menlo`, `Consolas`) for prices, section numbers, and metadata.

---

## 2. Eight-Point Grid (8pt Spatial System)

All margins, paddings, gaps, icon sizes, and container gutters must be multiples of **8px** (with **4px** half-steps permitted only for tight inline badge/icon alignment):

| Token | Value | Usage |
| :--- | :--- | :--- |
| `--space-1` | `4px` (`0.25rem`) | Micro-gaps (icon-to-label, tight badge padding) |
| `--space-2` | `8px` (`0.5rem`) | Inline button gaps, compact list spacing |
| `--space-3` | `16px` (`1rem`) | Card internal gaps, input padding, mobile gutters |
| `--space-4` | `24px` (`1.5rem`) | Card padding, grid gaps, container horizontal padding |
| `--space-5` | `32px` (`2rem`) | Card-to-card desktop gaps, modal padding |
| `--space-6` | `48px` (`3rem`) | Header-to-grid section spacing |
| `--space-7` | `64px` (`4rem`) | Compact section vertical padding |
| `--space-8` | `96px` (`6rem`) | Standard section vertical padding (`padding-block: 96px`) |
| `--space-9` | `128px` (`8rem`) | Hero vertical breathing room |

**Border Radii (8pt aligned):** `8px` (inputs/badges), `16px` (cards/drawers), `24px` (section wrappers), `9999px` (pills/avatars).

---

## 3. Type Scale (1.250 Major Third)

Base font size: `16px` (`1rem`). Line-heights and letter-spacing are locked per tier:

| Role | Size (`clamp` / `rem`) | Weight | Line Height | Letter Spacing |
| :--- | :--- | :--- | :--- | :--- |
| **Display / Hero H1** | `clamp(2.5rem, 5vw, 4rem)` (`40px → 64px`) | `800` | `1.08` | `-0.025em` |
| **Section H2** | `clamp(1.75rem, 3.5vw, 2.75rem)` (`28px → 44px`) | `800` | `1.15` | `-0.02em` |
| **Subsection H3** | `clamp(1.25rem, 2vw, 1.5rem)` (`20px → 24px`) | `700` | `1.3` | `-0.015em` |
| **Card Title H4** | `1.125rem` (`18px`) | `700` | `1.35` | `-0.01em` |
| **Body Large (Lead)** | `1.125rem` (`18px`) | `400` | `1.65` | `0` |
| **Body Default** | `1rem` (`16px`) | `400` | `1.65` | `0` |
| **Body Small / Meta** | `0.875rem` (`14px`) | `500` | `1.5` | `0` |
| **Eyebrow / Caption** | `0.75rem` (`12px`) | `700` | `1.2` | `0.14em` (uppercase) |

---

## 4. Three.js Hero, HDRI Colors & Particle Effect

### 3D Hero Scene (`HeroCanvas`)
- **Subject:** A bespoke, multi-part 3D **Scales of Justice** (or Chambers Gavel + Scales assembly) rendered with `@react-three/fiber` / `three` inside the Hero right column / full-bleed backdrop, paired cleanly with the editorial typography.
- **Mesh Grouping (Required for Scroll Deconstruction):** Build the 3D object as named, distinct child groups/meshes rather than a single merged mesh:
  1. `basePedestal` (tiered plinth)
  2. `centralPillar` (fluted column)
  3. `fulcrumBeam` (crossbar)
  4. `leftPanGroup` & `rightPanGroup` (chains + weighing pans)
  5. `outerRingHalo` (optional subtle astrolabe/seal ring)
- **HDRI Environment & PBR Materials:**
  - Use a studio/chambers HDRI environment map (`<Environment>` from `@react-three/drei` with a local `.hdr` or procedural `Lightformer` studio rig) so metallic surfaces reflect warm champagne gold and deep midnight navy instead of flat directional lighting.
  - **Brushed Champagne Gold:** `metalness: 0.92`, `roughness: 0.22`, `color: "#D4AF37"`, `envMapIntensity: 1.4`.
  - **Obsidian / Midnight Navy Accent:** `metalness: 0.4`, `roughness: 0.35`, `color: "#0A1322"`.
- **Ambient Particle Field:**
  - GPU-friendly `THREE.Points` (or `@react-three/drei` `<Sparkles>`) with ~150–300 soft gold dust motes (`#E5C158`, additive blending, low opacity `0.25–0.45`) drifting slowly in depth.
  - Subtle mouse-parallax tilt on desktop; **disabled or reduced** under `prefers-reduced-motion: reduce` and throttled/simplified on low-power mobile viewports.

---

## 5. GSAP ScrollTrigger & 3D Element Deconstruction on Scroll

- **Registration:** Use `gsap` + `ScrollTrigger` with `@gsap/react` (`useGSAP`) and `gsap.matchMedia()` so animations are scoped, cleaned up on unmount, and respect `prefers-reduced-motion`.
- **Scroll-Driven 3D Deconstruction (Exploded View):**
  - Scrubbed `ScrollTrigger` (`scrub: 1.2`) tied to the Hero → InstructorProfile scroll range:
    - As the user scrolls down, the 3D Scales of Justice **deconstructs smoothly** into an exploded architectural diagram:
      - `fulcrumBeam` lifts (`+y`) and tilts slightly.
      - `leftPanGroup` and `rightPanGroup` separate outward (`-x` / `+x`) and drift down.
      - `centralPillar` rotates gently on `Y` while `basePedestal` drops (`-y`).
      - Particles expand outward and fade as the camera/scene transitions into the `InstructorProfile` section.
  - Scrolling back up reverses the assembly seamlessly back to the balanced Scales.
- **Section Choreographies:**
  - Staggered `fromTo` reveals (using GPU-composited `transform` and `opacity` only—no layout-thrashing properties) for `Courses` cards, `YouTubeLectures`, `Reviews`, and `BlogPreview` rows.

---

## 6. Micro-Interactions

- **Tactile Buttons:** Subtle spring press (`scale(0.97)` on `:active`), smooth `translateY(-2px)` lift on `:hover`, and directional arrow nudge on `.btn-arrow-icon`.
- **Card & Row Polish:** Crisp `1px` border-color illumination to `--accent-gold-border` on hover, with `transform: translateY(-4px)` and `200ms–250ms cubic-bezier(0.22, 1, 0.36, 1)` easing.
- **Navbar & Cart Feedback:** Active route pill indicator, cart badge pop animation on item add, and keyboard-accessible focus rings (`outline: 2px solid var(--accent-gold); outline-offset: 2px;`).
- **Reduced Motion:** All micro-interactions, GSAP ScrollTriggers, and Three.js particle/idle rotations must gracefully degrade when `prefers-reduced-motion: reduce` is active.
