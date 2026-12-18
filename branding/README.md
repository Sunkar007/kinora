# Kinora: Brand Identity

Kinora is the public face of the IMDb Movies Dataset project: the web app that lets people explore 85,000 films through the normalized database. The name joins *kino* (cinema) with *-ora*, which suggests light and the hour: the moment the lights go down and the film starts.

The identity rests on one idea: **the spotlight**. The Kinora icon carries one point of Ember light: the beam that opens from the K. The wordmark and the rest of the system stay quiet and neutral, so the light can do that job.

---

## 1. Logo system

| Asset | Files | Use |
|---|---|---|
| **Wordmark** (Paper) | `logo/kinora-wordmark-paper.svg`, `png/logo/kinora-wordmark-paper@2x.png` | Site header and footer, anywhere the name stands on a dark ground |
| **Icon: Beam K** (black tile) | `icon/kinora-icon-c-black.svg`, `png/icon/kinora-icon-c-black-{512,1024}.png` | Sign-in page, app icon, social avatar, title slides |
| **Favicon** | `favicon/favicon.svg`, `favicon/favicon.ico`, `png/favicon/apple-touch-icon.png` | Browser tabs, bookmarks, home screen |

Kinora has a dark interface, so only the dark-ground versions are kept. Use the SVGs wherever possible.

### The wordmark
"Kinora" is set in **Inter SemiBold** with −2% tracking, then converted to outlines. The SVG files need no font installed. Keep the initial capital. Don't retype the wordmark in a live font or a different weight.

### Icon C: Beam K
The Inter SemiBold K from the wordmark. From the vertex where its arms meet, a beam of Ember light opens to the right and fades out, like a projector throwing light at the screen. Because it uses the wordmark's own K, it is the closest match to the logotype. It is the one Kinora icon, the favicon included. At 16 px the beam reduces to a small Ember wedge beside the K, which still reads.

### The tile
The icon sits on an **Ink 950** tile with a Paper K and an Ember beam. White and Ember tiles and icon + wordmark lockups were drawn earlier but are not used on the site, so they were removed. If the site ever gets a light theme, add them back to `source/build.py`: the tile function takes any background, K and beam colour.

### Construction
Tile 120 × 120 with corner radius 28 (23%). The K's cap height is 58, set slightly left of centre so the beam fills the right side.

### Clear space
Keep a margin of **25% of the tile width** around the icon, and the height of the K around the wordmark.

### Minimum sizes
| Asset | Digital | Print |
|---|---|---|
| Wordmark | 64 px wide | 18 mm |
| Icon | 16 px (favicon) | 6 mm |

### Backgrounds
- **Dark grounds** (the whole site): the Paper wordmark and the black-tile icon.
- **Photos:** add a 60% Ink scrim behind the logo first.

### Don'ts
- Don't recolour the beam to anything but Ember.
- Don't reduce the icon to one colour.
- Don't stretch, rotate, outline or add shadows to the icons or wordmark.
- Don't pair the logo with film reels, clapperboards, tickets or popcorn.

## 2. Colour

A neutral‑first palette. Ink and Paper do nearly all the work. Ember is the spotlight, so it gets used sparingly: one primary action, the active state, the dot.

| Token | Hex | Role |
|---|---|---|
| **Ink 950** | `#0E0E14` | Primary dark surface, body text on light |
| Ink 900 | `#17171F` | Raised dark surface (cards, header in dark mode) |
| Ink 800 | `#22222C` | Borders and dividers in dark mode |
| Ink 600 | `#5E5E6B` | Secondary text on light (5.9:1 on Paper) |
| Ink 400 | `#8E8E9A` | Secondary text on dark (5.9:1 on Ink 950) |
| **Paper 50** | `#F6F5F1` | Primary light surface, text on dark |
| Paper 200 | `#E4E2DC` | Borders and dividers on light |
| White | `#FFFFFF` | Cards on Paper |
| **Ember 500** | `#FF5A36` | Spotlight: logo dot, primary button, focus ring, key highlight |
| Ember 700 | `#C93C1C` | Ember used as text or links on light grounds (4.6:1 on Paper) |
| Ember 100 | `#FFE6DE` | Tinted backgrounds, selected rows on light |
| Lagoon 500 | `#1F8A85` | Second data series in charts; never in the logo |

**Contrast rules (WCAG 2.1 AA)**
- Ink on Paper: 17.6:1. Paper on Ink 900: 16.3:1.
- Ember 500 as text **only on dark grounds** (6.2:1 on Ink). On light grounds, use Ember 700.
- Buttons filled with Ember 500 carry **Ink** labels (6.2:1), never white (3.1:1 fails).
- Ratio of use, roughly: 60% Ink or Paper surfaces, 35% neutral greys, at most 5% Ember.

---

## 3. Typography

| Role | Typeface | Notes |
|---|---|---|
| Wordmark, UI and headings | **Inter** (variable, Google Fonts, OFL) | The wordmark is Inter SemiBold (600), −2%. Headlines at 600 with −2% tracking; body at 400 |
| Titles | **Figtree** SemiBold (Google Fonts, OFL) | Film, person and page titles, hero lines. Never for UI controls |
| Data and SQL | **JetBrains Mono** (Google Fonts, OFL) | Ratings, years, runtimes, query snippets; tabular figures |

Type scale (1.25 ratio, rem based on 16 px):

| Style | Size / line height | Weight | Family |
|---|---|---|---|
| Display | 56 / 60 | 600, −2% | Figtree 600 for titles, Inter 600 elsewhere |
| H1 | 40 / 46 | 600, −1.5% | Inter |
| H2 | 28 / 34 | 600, −1% | Inter |
| H3 | 20 / 28 | 600 | Inter |
| Body | 16 / 24 | 400 | Inter |
| Small | 14 / 20 | 400 | Inter |
| Caption / Data | 12 / 16 | 500 | JetBrains Mono |

---

## 4. Spacing, radius, elevation

- **Base unit 4 px.** Scale: 4, 8, 12, 16, 24, 32, 48, 64, 96.
- Component padding is usually 12 or 16. Section gaps are 48 or 64. Hero padding is 96.
- **Radius:** 6 (inputs, chips), 12 (cards, posters), 20 (modals, large panels), full (pills, avatars). The icons use a 23% corner radius (28 on 120).
- **Elevation:** borders before shadows. On light grounds, a 1 px Paper 200 border. On dark grounds, a 1 px Ink 800 border. A single soft shadow is reserved for floating layers (`0 8px 24px rgba(14,14,20,.12)`).

---

## 5. Imagery and motion

- Film stills and posters carry the colour. The interface stays neutral around them.
- Posters always sit at 2:3 with a 12 px radius on an Ink 900 placeholder.
- Motion is short and calm: 160–240 ms, `cubic-bezier(.2,.8,.2,1)`. The one signature motion is the **spotlight**: on hover, a soft Ember glow (Ember 500 at 16% opacity, 24 px blur) rises behind the focused card.

---

## 6. Voice

Calm, knowing, a little cinematic. Short sentences. Say what the data shows ("Dramas from the 1990s average 6.8"), not hype. In running text, write **Kinora**, the same way the wordmark does.

---

## 7. How the logo was chosen

1. Twenty‑four logo concepts were generated in **ComfyUI** with the **Z‑Image Turbo** diffusion model (Qwen3‑4B text encoder) from 24 written briefs: geometric K monograms, lens and aperture forms, light beams, a horizon, frames, wordmarks, app icons. The concepts are not kept in the project.
2. In parallel, about 30 vector variations were sketched by hand along the strongest directions. Three finalists came out of that: A (Spotlight k), B (Lens) and C (Beam K).
3. Review: the Inter SemiBold wordmark was chosen. C was chosen as the closest match to the wordmark and became the only icon, the favicon included. A and B were dropped.
4. Directions that were dropped earlier: the split "horizon" disc (too close to a Poké Ball), a ring with a dot (too close to camera‑app icons), solid triangle beams (they read as a media "previous" button), and generic block K monograms.
5. The final marks were checked visually so they don't resemble the logos of TMDb, IMDb, Apple TV, Netflix, Letterboxd, MUBI, Plex or JustWatch. This was not a legal trademark search.

All final artwork is vector geometry. `source/build.py` regenerates the SVGs and `source/export_png.sh` the PNGs. The wordmark and the K of icon C are Inter SemiBold outlines (SIL Open Font License), extracted with `source/outline_font.py`. The AI outputs were exploration only and are not part of any final asset.
