# PROJECT MANIFEST — STICKMAN SNOWBALL STRIKERS: HOLIDAY CUP

**Status:** **Release Candidate v1.0 Ready** (Hotfix 16D + Dual-Target `PlatformBridge`)
**Target Resolution:** `540 x 960` Portrait 2D HTML5 Canvas + Web Audio
**Creator Signature:** `@2026 Developed by MrLuke1618.`

---

## 1. Root & Release Architecture
- `index.html` — Root entry point for YouTube Playables `.zip` packaging & Capacitor mobile wrapper; hosts `window.PlatformBridge` (`youtube_playable` default / `admob_mobile` mode) with zero external URLs.
- `bundle.js` — Minified browser bundle built from `index.tsx` (zero external network requests).
- `styles.css` — Minified Tailwind v4 stylesheet built from `styles.input.css`.
- `App.tsx` — Top-level React shell, Title Screen `PortraitCarousel`, `MatchSetupOverlay`, `MovieTheaterOverlay`, `ClubhouseOverlay`, `CodexOverlay`, `MusicBoxOverlay`, `ProfileVaultOverlay`, and `PlatformBridge` ad/lifecycle hooks.
- `PortraitCarousel.tsx` — `9:16` Portrait UI Carousel system, `MatchSetupIcon`, `MatchSetupOverlay`, `MovieTheaterOverlay`, and `ClubhouseOverlay`.
- `gameEngine.ts` — Core 60 FPS `540 x 960` 2D Canvas simulation, swipe curve physics, Boss Goalkeepers, Wingman combos, Holiday Rewind, and reactive mascot state dispatch.
- `YTPlayablesBridge.ts` — `YTPlayablesBridge` (`window.ytgame`) + `platformBridge` dual-target wrapper (`youtube_playable` / `admob_mobile`).
- `SaveVault.ts` — 3-slot Base64 local + cloud save system with single-slot carousel & Reset Progress.
- `SoundEngine.ts` — Warm Holiday Orchestral Web Audio synthesizer with `suspendByHost()` / `resumeFromHost()` ad & lifecycle audio gating.
- `MascotAndSkillsData.ts` — 10 Sideline Mascots with unique 3-state (`idle`, `anticipation`, `celebrate`) animations & 12 Pro Striker Skills.
- `src/game/MovieTheaterData.ts` & `src/game/MovieTheaterRenderer.ts` — `9:16` portrait cinema poster stage (`172 x 306`), 3-step progression pipeline tracker, and direct `PLAY ... TO UNLOCK` launch actions.
- `src/game/ElementalChemistrySystem.ts` — Elemental shot chemistry and subtle `rgba(255, 255, 255, 0.24)` fading snow trails (`2.2s` dissolve, cleared on shot reset).

## 2. Asset vs. Procedural Rendering Matrix
| Entity / Layer | Pipeline | Source |
| :--- | :--- | :--- |
| Striker & Keeper Sprites | Real PNG Assets + Canvas Rig | `assets/images/stickman_striker*.png`, `practice_keeper_target.png` |
| Snowball, Stars & Bullseye | Real PNG Assets | `assets/images/snowball_football.png`, `holiday_star_life.png`, `top_bin_bullseye.png` |
| 15 Layered Stadiums | Real Backdrop + 2D Parallax Canvas | `assets/images/alpine_stadium_backdrop.png` + `StadiumParallaxEngine.ts` |
| 10 Sideline Mascots | 2D Procedural Canvas Rig (3-State) | `MascotAndSkillsData.ts` |
| Audio & BGM | Real MP3 + Procedural Web Audio | `assets/audio/holiday_cup_bgm.mp3` + `SoundEngine.ts` |

## 3. Open Bugs & Softlock Tracker
- **None** — All Hotfix 16D items verified and `bundle.js` + `styles.css` + `index.html` built cleanly with zero external URLs.

## 4. Build History
- **Hotfix 16C:** Exported baseline from Google Playgrounds.
- **Hotfix 16D (Release Candidate v1.0 Ready):** Special-character scrub (`PASS VOLLEY`, `HOLIDAY REWIND: RESTORE 4 STARS!`), consolidated `MATCH SETUP` card & modal, `9:16` `MOVIE THEATER` portrait stage + 3-step pipeline + `PLAY ... TO UNLOCK`, 3-state animations for all 10 mascots, `2.2s` fading snow trails, Dual-Target `PlatformBridge` in `index.html`, and root YouTube Playables bundle.
