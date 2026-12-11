# NIXZZON.CHANNEL — ARCHITECTURAL & DESIGN RULES

## 1. Role & Execution Protocol (Antigravity Agent Rules)
You are a Senior Creative Frontend Architect building a commercial, Awwwards-grade tactical terminal portfolio & digital store for `nixzzon.channel` (video editing director + digital products + social hub).
- ALWAYS create a concise Implementation Plan before editing multiple files.
- Work strictly in isolated sprints; never rewrite unrelated working components.
- Never leave placeholders like `// TODO` or mock dead buttons — every interactive element must have a real handler, modal, or feedback state.
- After every sprint, run `npm run build` and verify zero TypeScript/Vite errors before reporting completion.

## 2. Tech Stack & Zero-Cost Hosting Constraints
- Core: Vite + React 19 + TypeScript + Tailwind CSS.
- Motion Engine: **GSAP (`ScrollTrigger` + `Flip`)** for scroll choreography, section reveals, and smooth layout morphing on portfolio filtering.
- Interactive Vector Slot: **`@rive-app/react-canvas`** ready wrapper component (`RiveHudSlot.tsx`) with crisp SVG/Canvas fallback so `.riv` state-machine animations can be dropped into `/public/rive/` without refactoring.
- Audio Engine: Custom hook `useTacticalAudio` using native **Web Audio API** (zero external audio files; synthesized hover tick, click latch, glitch alert, CLI beep; global MUTE toggle in Top Bar; auto-unlocks after first user gesture).
- NO heavy Three.js/Spline WebGL scenes (keep mobile Lighthouse performance >90 and 60 FPS).
- Hosting: **GitHub Pages** via GitHub Actions workflow (`.github/workflows/deploy.yml`) + `public/CNAME` containing `nixzzon.channel`.
- Data Layer (CMS replacement): Typed JSON modules in `src/data/` (`projects.json`, `products.json`, `services.json`, `i18n.json`).
- Localization: Instant EN (default) / RU switch stored in `localStorage` + synced with `?lang=ru` query param (NO `/ru` path routing to prevent GitHub Pages 404).

## 3. Visual System (Valorant UI + RetroNova + Tactical Avionics)
STRICT PROHIBITIONS:
- NO `rounded-md`, `rounded-lg`, `rounded-xl`, `rounded-full` on cards/buttons.
- NO soft purple/blue AI gradients or glassmorphism blur blobs.

MANDATORY GEOMETRY & STYLING:
- Chamfered tactical corners via reusable CSS utility classes (`clip-path: polygon(...)`).
- Exposed 1px engineering grid (`#1C1D24`), corner crosshair markers (`+`), technical micro-labels (`SYS.01`, `REC`, `BITRATE`, `UTC`), and ultra-subtle scanline/noise overlay (`pointer-events-none`).
- Snappy transitions: `120ms–200ms` with `cubic-bezier(0.16, 1, 0.3, 1)`.
- Reusable `<ScrambleText />` component for character-decoding effect on headings and hover CTAs.

Palette (`src/index.css` variables):
- `--bg-void: #08080A` | `--bg-surface: #0D0E12`
- `--accent-red: #FF2A2A` | `--accent-red-dark: #E60000`
- `--text-primary: #FFFFFF`
- `--border-carbon: #1C1D24` | `--border-active: #2B2D38`
- `--text-phosphor: #8E92A4`

Typography (Google Fonts):
- UI / Status / CLI: `JetBrains Mono` (UPPERCASE, tracking `0.12em`)
- Display / Valorant-style Hero & Metrics: `Chakra Petch` (700) / `Bebas Neue`
- Body copy (RU + EN legible): `Space Grotesk` / `Inter`

## 4. Gamified Architecture & Conversion Funnel
1. **TOP BAR (Fixed HUD):** Live Status pulse // Operator XP bar (fills as user explores sections) // EN|RU switch // SFX Audio Toggle // Live UTC clock.
2. **HERO HUD:** Kinetic display headline, Rive/SVG tactical emblem slot, slot availability status, dual CTAs (`START MISSION BRIEF` / `OPEN ARSENAL`).
3. **OPERATOR PROFILE & STATS:** Gamified operator card with animated telemetry bars (`Level`, `Timeline Mastery: 99%`, `Retention Architecture`, `Sound Design`, `Projects Rendered`).
4. **PORTFOLIO VIEWFINDER:** Filterable grid powered by GSAP `Flip`. Cards styled as camera viewfinders with live hover preview, codec metadata (`ProRes 422 HQ / H.265 10-bit`), YouTube chromeless modal player, and an interactive **Before/After comparison slider** (RAW vs Final Grade/FX).
5. **ARSENAL / DIGITAL STORE:** Inventory-style cards (rarity tier, preview, price). Clicking Buy opens a **Unified Tactical Checkout Modal** (no jarring exit): options for **Card/Apple Pay (Whop)**, **Crypto USDT/TON (Cryptomus + one-click copy)**, and **Telegram Bot**, plus promo-code field linked to the site's easter egg.
6. **INTERACTIVE DIAGNOSTIC BRIEF (Zero-Party Data Funnel):** Replaces plain contact form. 4-step HUD quiz (Content Format -> Bottleneck -> Volume -> Target Budget) that calculates a tactical mission tier (`Tier 1 / 2 / 3`), recommends a package, and submits structured data via Web3Forms / secure webhook (never expose Telegram bot tokens in client code).
7. **RADAR / SOCIAL HUB:** Chamfered hex/grid nodes (Telegram, YouTube, Instagram, TikTok, X, LinkedIn, Discord) with red horizontal scanline on hover.
8. **FOOTER CLI CONSOLE:** Interactive terminal input (`help`, `status`, `portfolio`, `store`, `brief`, `clear`, `overdrive`). Running the hidden command unlocks a visual overdrive mode + reveals a `-15%` Arsenal promo code stored in session state.

## 5. Sprint Roadmap
- **Sprint 1:** Repo scaffold, Tailwind + CSS tokens + chamfer utilities, `i18n` context, `useTacticalAudio`, Top Bar + XP tracker, Hero HUD, CLI Console, GitHub Actions deploy pipeline.
- **Sprint 2:** Operator Stats, Portfolio Viewfinder with GSAP `Flip` filters, chromeless YouTube modal & Before/After slider.
- **Sprint 3:** Arsenal Store + Unified Checkout Modal, 4-step Interactive Diagnostic Brief, Radar Socials, mobile responsiveness & performance pass.
