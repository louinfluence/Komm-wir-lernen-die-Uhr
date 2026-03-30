# CLAUDE.md — Komm wir lernen die Uhr

This file provides guidance for AI assistants working in this codebase.

---

## Project Overview

**"Komm wir lernen die Uhr"** (German: "Come, let's learn the clock") is an educational web application for teaching German-speaking children how to read analog clocks.

- **Type:** Static, client-side HTML/CSS/JS web app — no build step, no framework, no dependencies
- **License:** CC0 1.0 Universal (public domain)
- **Deployment:** GitHub Pages via `.github/workflows/static.yml` (auto-deploys on push to `main`)

---

## Repository Structure

```
/
├── index.html          # Landing page / main menu
├── lernspiel.html      # Learning game hub (chapter/level selection)
├── uhr.html            # Interactive clock (free practice)
├── opt.html            # Settings page (currently empty)
├── css/
│   ├── style.css       # Global styles, themes, responsive layout
│   └── level.css       # Game-specific styles, HUD, animations
├── js/
│   ├── main.js         # Central controller, navigation, audio, HUD
│   ├── clock.js        # Clock mechanics (hand rotation, modes, slider)
│   └── levels.js       # All level logic and game UI (~14,700 lines)
├── data/
│   └── levels.json     # Level definitions (extensible JSON format)
├── assets/
│   ├── images/         # Clock faces, hand PNGs, scenario images
│   ├── sounds/         # erfolg.mp3 (success), wrong.mp3 (error)
│   └── videos/         # Tutorial videos (MP4)
└── .github/
    └── workflows/
        └── static.yml  # GitHub Pages deployment
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Markup | HTML5 |
| Styling | CSS3 (custom properties, flexbox, grid, animations) |
| Logic | Vanilla JavaScript (ES6+), no frameworks |
| Fonts | Google Fonts — Nunito & Poppins |
| Storage | `localStorage` (dark mode preference only) |
| Build | None — open directly in browser or serve with any static server |
| CI/CD | GitHub Actions → GitHub Pages |

There is **no `package.json`, no `node_modules`, no bundler, and no test runner**.

---

## Key Files & Responsibilities

### `js/main.js` (480 lines)
Central application controller. Responsibilities:
- **Navigation** — page routing between index, lernspiel, uhr, test, opt
- **Sound system** — initializes `window.sfx` with `success()` / `wrong()` methods; handles browser autoplay policy with an unlock mechanism
- **Level launcher** — listens for level card clicks, calls `window.initLevelN()` or `window.startLevelN()` from `levels.js`
- **HUD** — manages score, lives/hearts, streak, and progress bar
- **Clock page init** — wires up slider, toggle switches (12h/24h, realtime/learning, dark/light)
- **Video placement** — inserts video cards alongside chapter rows in `lernspiel.html`

### `js/clock.js` (166 lines)
All interactive clock rendering. Responsibilities:
- `setTime(hours, minutes)` — master setter; rotates hands via CSS `transform: rotate()`
- `updateClock()` — applies continuous angle tracking (no 0°/360° jumps)
- `formatTime()` / `updateTimeLabel()` — determines time-of-day phase (morgens, mittags, etc.) and applies color classes
- `applyDialForMode()` — swaps clock face image between 12h and 24h variants
- `startRealtimeClock()` / `stopRealtimeClock()` — real-time mode using `setInterval`, includes second hand
- `updateClockFromSlider()` — converts 0–1440 slider value to hours/minutes

### `js/levels.js` (~14,700 lines)
All level implementations. Levels 1–6 and 16 are implemented; levels 7–15 are not yet coded.

Level types present:
| Type | Description |
|---|---|
| Drag-and-drop | Match clock time to scenario image (Level 1) |
| Button selection | Match scenario image to time-of-day label (Level 2) |
| Clock input | User manipulates a clock to set a target time (Level 3) |
| Answer buttons | Read a displayed clock, select correct answer (Levels 4–6) |
| Advanced scoring | Lives, streaks, and sequential tasks (Level 16) |

Key functions: `loadLevels()`, `window.initLevelN()`, `window.startLevelN()`, drag event handlers (mouse + touch).

### `data/levels.json`
Structured level config. Example format:
```json
{
  "levels": [
    {
      "id": 1,
      "type": "dragDrop",
      "tasks": [
        { "time": "07:00", "image": "Morgen.PNG", "label": "Morgen" }
      ]
    }
  ]
}
```

---

## Event System

Custom DOM events are used for decoupled communication between `levels.js` and `main.js`:

| Event | Fired by | Handled by |
|---|---|---|
| `answer:correct` | `levels.js` | `main.js` → plays success sound, updates HUD |
| `answer:wrong` | `levels.js` | `main.js` → plays error sound, decrements lives |

Standard events: `dragstart`, `dragover`, `drop`, `touchstart`, `touchmove`, `touchend`, `pointerup`.

---

## Theming & CSS Variables

Global CSS custom properties are defined in `style.css` under `:root` (light) and `.dark` (dark):

```css
--bg-start, --bg-end   /* gradient background */
--text                 /* primary text color */
--accent               /* highlight/button color */
--menu-bg              /* sidebar background */
```

Dark mode class `.dark` is toggled on `<body>` and persisted to `localStorage` with key `darkMode`.

---

## Development Conventions

### Language
- UI text, comments, and variable names are a **mix of German and English**. German is used for user-facing strings; English is acceptable for code logic.
- Chapter names: `Einstieg` (Intro), `Volle Stunden` (Full Hours), `Viertelstunden` (Quarter Hours), `Minuten` (Minutes)
- Time-of-day phases: `morgens`, `mittags`, `nachmittags`, `abends`, `nachts`

### Code Style
- ES6+ syntax (arrow functions, `const`/`let`, template literals, destructuring)
- No modules (`import`/`export`) — all scripts are global-scope, loaded via `<script>` tags
- Functions exposed to other files go on `window` (e.g. `window.initLevel1 = function() {...}`)
- CSS class names use camelCase for JS-manipulated classes; kebab-case for static layout classes

### Adding a New Level
1. Add level data entry to `data/levels.json`
2. Add a level card `<div class="level-card" data-level="N">` in `lernspiel.html` under the appropriate chapter
3. Implement `window.initLevelN()` or `window.startLevelN()` in `js/levels.js`
4. The click handler in `main.js` will automatically route to it via `data-level` attribute

### Adding a New Chapter Video
Place the video card HTML adjacent to the chapter's level grid in `lernspiel.html`. Videos use the `.video-card` class and inherit chapter color theming from their parent `.chapter-*` container.

---

## Running Locally

No install or build required. Simply serve the root directory as a static site:

```bash
# Python
python -m http.server 8000

# Node (npx)
npx http-server .

# Then open: http://localhost:8000
```

Opening `index.html` directly via `file://` also works but some browsers may block local audio/video.

---

## Deployment

Pushes to `main` automatically deploy to GitHub Pages via `.github/workflows/static.yml`. The entire repository root is uploaded as the artifact. No build step runs.

---

## Known Gaps & Incomplete Areas

| Area | Status |
|---|---|
| Levels 7–15 | Referenced in HTML/JSON but not implemented in `levels.js` |
| `opt.html` | File exists but is completely empty |
| `test.html` | Referenced in navigation but file does not exist |
| Quarter Hours / Minutes tutorial videos | Placeholder image used, no video yet |
| User progress persistence | Not implemented — progress resets on page reload |
| Automated testing | No test framework configured |
| Error handling | Minimal; no fallbacks for missing assets |

---

## Asset Reference

| File | Purpose |
|---|---|
| `assets/images/Ziffernblatt.png` | 12-hour clock face |
| `assets/images/Ziffernblatt_24h.png` | 24-hour clock face |
| `assets/images/Stundenzeiger.png` | Hour hand |
| `assets/images/Minutenzeiger.png` | Minute hand |
| `assets/images/Sekundenzeiger.png` | Second hand |
| `assets/images/Morgen.PNG` | Morning scenario (07:00) |
| `assets/images/Schule.PNG` | School scenario (09:00) |
| `assets/images/Hobby.PNG` | Leisure scenario (16:00) |
| `assets/images/Schlaf.PNG` | Sleep scenario (21:00) |
| `assets/sounds/erfolg.mp3` | Correct answer sound |
| `assets/sounds/wrong.mp3` | Wrong answer sound |
| `assets/videos/Video_Tageszeiten.MP4` | "Times of Day" tutorial |
| `assets/videos/volle_stunde.mp4` | "Full Hour" tutorial |
