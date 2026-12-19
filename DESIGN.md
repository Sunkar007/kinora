---
name: Kinora
description: A dark screening-room catalogue for 85,000 films, served live from a normalized SQL database.
colors:
  ink-950: "#0e0e14"
  ink-900: "#17171f"
  ink-850: "#1b1b24"
  ink-800: "#22222c"
  ink-700: "#33333f"
  ink-500: "#6b6b78"
  ink-400: "#8e8e9a"
  ink-300: "#b4b3bc"
  paper: "#f6f5f1"
  ember: "#ff5a36"
  ember-strong: "#ff7352"
  ember-tint: "rgb(255 90 54 / 0.14)"
  line: "rgb(246 245 241 / 0.08)"
  line-strong: "rgb(246 245 241 / 0.16)"
  danger: "#ff7a6b"
typography:
  display:
    fontFamily: "Figtree, Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 1.8rem + 3vw, 4rem)"
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Figtree, Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 1.8rem + 1.8vw, 3rem)"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  body-sm:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.3
  label:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.33
    letterSpacing: "0.01em"
  data:
    fontFamily: "JetBrains Mono, ui-monospace, SF Mono, Menlo, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
    letterSpacing: "-0.01em"
    fontFeature: "tnum"
rounded:
  sm: "6px"
  md: "12px"
  lg: "20px"
  full: "9999px"
spacing:
  s-1: "4px"
  s-2: "8px"
  s-3: "12px"
  s-4: "16px"
  s-5: "20px"
  s-6: "24px"
  s-8: "32px"
  s-10: "40px"
  s-12: "48px"
  s-16: "64px"
  s-24: "96px"
components:
  button-primary:
    backgroundColor: "{colors.ember}"
    textColor: "{colors.ink-950}"
    rounded: "{rounded.full}"
    padding: "0 20px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.ember-strong}"
  button-secondary:
    backgroundColor: "{colors.line}"
    textColor: "{colors.paper}"
    rounded: "{rounded.full}"
    padding: "0 20px"
    height: "44px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink-300}"
    rounded: "{rounded.full}"
    padding: "0 20px"
    height: "44px"
  button-toggle-pressed:
    backgroundColor: "{colors.ember-tint}"
    textColor: "{colors.ember}"
    rounded: "{rounded.full}"
  button-sm:
    height: "34px"
    padding: "0 16px"
  chip:
    backgroundColor: "transparent"
    textColor: "{colors.ink-300}"
    rounded: "{rounded.full}"
    padding: "0 12px"
    height: "32px"
  chip-pressed:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink-950}"
  input:
    backgroundColor: "{colors.ink-900}"
    textColor: "{colors.paper}"
    rounded: "{rounded.sm}"
    padding: "0 12px"
    height: "44px"
  poster:
    backgroundColor: "{colors.ink-850}"
    rounded: "{rounded.md}"
  poster-hero:
    rounded: "{rounded.lg}"
  header-search:
    textColor: "{colors.ink-400}"
    rounded: "{rounded.full}"
    height: "38px"
    width: "280px"
  toast:
    backgroundColor: "{colors.ink-800}"
    textColor: "{colors.paper}"
    rounded: "{rounded.md}"
    padding: "12px 12px 12px 16px"
---

# Design System: Kinora

## Overview

**Creative North Star: "The Screening Room"**

The films are the light; the interface is the dark room around them. Every surface is a layer of Ink, separated from the next by tone and a hairline rather than by shadow, and Paper-coloured text sits on top at high contrast. One warm Ember spotlight does all the pointing: the primary action, the focus ring, the rating dot, the pressed toggle, the glow under a lifted poster. Everything else stays neutral so the poster art and backdrops carry the colour.

Density is that of a catalogue app (rails, grids, detail pages), with two cinematic moments: the home hero, a full-bleed backdrop that falls off from an upper-right light source into Ink, and the movie hero band built the same way. Film titles and page titles are set in Figtree SemiBold at display sizes; the UI is Inter; every number a viewer might compare (year, runtime, rating, votes) is JetBrains Mono with tabular figures. Glass appears only on floating layers: the scrolled header, the header menus and the search palette.

The system rejects the category defaults: no blue gradients, no rating doughnuts, no neon edges, no glass on resting panels.

**Key Characteristics:**
- Ink tonal layers (950 / 900 / 850 / 800) with Paper hairlines at 8% and 16%.
- One Ember accent, rationed to roughly 5% of a screen.
- Figtree for titles, Inter for UI, mono for numbers.
- 2:3 posters with a 12px corner; a designed typographic poster (Ink, one Ember light, the title) when no image exists.
- Pill-shaped controls; 6px inputs; 12px and 20px containers.
- Motion is short and ease-out (120 / 200 / 320ms); the spotlight lift is the signature.

## Colors

A neutral-first dark palette: Ink and Paper do nearly all the work, and Ember is the only chromatic voice.

### Primary
- **Ember Spotlight** (`ember`): primary buttons, the 2px focus ring, the rating dot and rating bar, pressed Favorite/Watchlist toggles, search-match highlights, the active tab-bar icon, the hovered or focused rank numeral, the dot on genre tiles, the 6px status dot before the footer's dev-sample label, text selection and the input caret. As light rather than fill it is the upper-right radial (10 to 20% alpha) on typographic posters, genre tiles and avatars. Text on Ember fill is always Ink 950.
- **Hot Ember** (`ember-strong`): hover state of the primary button only.
- **Ember Haze** (`ember-tint`): background of pressed toggles, the focus halo on inputs, hover on toast actions.

### Neutral
- **Projection-Booth Black** (`ink-950`): page background, and the label colour on Ember and Paper fills.
- **Seat-Row Ink** (`ink-900`): first raised surface, matching the brand book: inputs, person rows, select menus, genre tiles, the solid mobile tab bar, and the foot of the typographic poster gradient.
- **Aisle Ink** (`ink-850`): second surface: poster placeholders, translucent palette and dropdown bodies.
- **Curtain Ink** (`ink-800`): third surface: toasts, avatars, and the top of the typographic poster gradient.
- **Scrollbar Ink** (`ink-700`): scrollbar thumbs; not a text colour.
- **Muted Ink** (`ink-500`): counts inside a selected Paper tab (dark text on light fill), and the resting rank numerals of the ranked rail (about 3.7:1 on Ink 950, large text only).
- **Usher Grey** (`ink-400`): tertiary text: metadata, captions, placeholders, group labels (5.9:1 on Ink 950).
- **Dim House Grey** (`ink-300`): secondary text: descriptions, inactive nav, card titles at rest, the dev-sample dataset label (9.3:1).
- **Screen Paper** (`paper`): primary text, the selected chip and selected search tab fill, the Sign in button (hover steps down to Dim House Grey fill).
- **Hairline** (`line`) and **Strong Hairline** (`line-strong`): Paper at 8% and 16% for dividers, card and field borders, chip outlines, progress-tick tracks. Translucent Paper at 6 to 14% is also the hover fill for ghost and secondary controls.
- **Soft Alarm** (`danger`): invalid field borders, error text and the error empty-state dot.

### Named Rules
**The One Spotlight Rule.** Ember is the only accent and is reserved for the primary action, focus, rating, pressed state and match highlight. It stays at or under about 5% of a screen. Lagoon (brand chart colour) has no UI role.

**The Ink Label Rule.** Anything filled with Ember or Paper carries an Ink 950 label, never white.

**The Paper Selection Rule.** Selection among peers (filter chips, search result tabs) is a solid Paper fill with Ink text; Ember is not used for selection, only for the pressed personal toggles.

**The One Light Source Rule.** Every image-less surface (typographic poster, genre tile, avatar) is Ink tonal layers lit by a single Ember radial from the upper right, the same direction as the hero backdrop falloff. There are no per-title or per-genre hues.

## Typography

**Display Font:** Figtree (with Inter, ui-sans-serif)
**Body Font:** Inter (with ui-sans-serif, system-ui)
**Label/Mono Font:** JetBrains Mono (with ui-monospace, SF Mono, Menlo)

**Character:** A soft, warm grotesque (Figtree SemiBold) names the films, a neutral grotesque runs the interface, and a monospace sets every figure so columns of years and ratings line up like a programme sheet. All three are self-hosted variable or single-weight WOFF2 files.

### Hierarchy
- **Display** (Figtree 600, 40 to 64px fluid, 1.02, -0.03em): the home hero film title only.
- **Headline** (Figtree 600, 36 to 48px fluid, 1.05, -0.025em): page titles (Browse, lists; About, person name and movie title up to 56 to 60px). Empty states and auth titles use the same face at 28px; genre tiles at 20px.
- **Title** (Inter 600, 20px, -0.015em): rail and section headings (18px under 640px). Global h1 to h4 default to Inter 600, -0.015em, balanced wrapping.
- **Body** (Inter 400, 16px, 1.5): overviews and prose, capped near 56ch in the hero; 14px for secondary copy.
- **Body small** (Inter 500, 14px, 1.3): card titles, buttons, nav links, menu items.
- **Label** (Inter 500, 12px, +0.01em, sentence case): field labels, group labels, footer column titles, captions.
- **Data** (JetBrains Mono 400, tabular-nums, -0.01em, via the `num` utility): years, runtimes, ratings (24px for the large rating), vote counts.

### Named Rules
**The Three Voices Rule.** Figtree names things (films, people, pages), Inter operates things, mono counts things. Figtree never appears on a control. The one Figtree figure is the ranked rail's decorative rank numeral, which is an ordinal mark rather than data.

**The Sentence Case Rule.** Labels and group headings are sentence case at 12px with at most +0.01em tracking; there are no uppercase tracked labels above headings.

## Layout

A centred page column of 1320px max plus side gutters (48px, 32px at 1024px and below, 20px at 640px and below). The fixed header is 64px tall (56px on small screens); content pads down by that height and full-bleed heroes pull themselves back up beneath it.

Spacing runs on a 4px base (4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 96). Rails sit 20px apart internally, cards stack poster and meta at 12px, the hero copy column at 16px, and hero blocks breathe at 64px.

Rails are horizontal scroll-snap tracks that bleed to the viewport edge while the first card aligns with the page grid. Poster columns are fluid (132 to 188px; wide variant 220 to 280px; ranked variant 190 to 250px including the numeral), switching to 38vw and 64vw under 640px. Arrow controls exist only on hover-capable pointers above 640px, and only when the track actually overflows; at either end the matching arrow disables to 30% opacity. Grids use `auto-fill` with `minmax`.

Responsive behaviour: the home hero is `clamp(560px, 78vh, 800px)` (82vh on phones) and drops its side poster below 1024px. Header nav collapses to a burger sheet below 900px. Below 768px a solid Ink 900 bottom tab bar (four tabs, hairline top border) takes over primary navigation and toasts rise above it.

## Elevation & Depth

Depth comes from tonal layering and hairlines first. Resting surfaces are flat: a darker or lighter Ink plus a 1px Paper hairline. Shadows appear only on floating layers (menus, toasts, palette) and as the Ember glow behind a lifted poster. Hero posters cast a soft drop-shadow onto the backdrop.

### Shadow Vocabulary
- **Float** (`box-shadow: 0 12px 32px -8px rgb(0 0 0 / 0.6), 0 2px 6px rgb(0 0 0 / 0.4)`): dropdown menus, toasts, the search palette.
- **Spotlight glow** (`box-shadow: 0 22px 48px -18px rgb(255 90 54 / 0.55)`): a pseudo-element behind a poster card, faded in on hover or focus.
- **Poster hairline** (`box-shadow: inset 0 0 0 1px` Hairline): inside every poster so light artwork still reads as an object on Ink.
- **Hero drop** (`filter: drop-shadow(0 28-30px 48-50px rgb(0 0 0 / 0.55))`): hero posters over backdrops.

### Named Rules
**The Flat-At-Rest Rule.** Panels at rest get tone and a hairline, never a shadow.

**The Glass-Only-Floats Rule.** Backdrop blur (16 to 24px) is allowed only on the scrolled header, header menus and the search palette with its scrim. The mobile tab bar is fixed chrome and stays solid Ink 900.

## Shapes

Three corner families. Controls are pills (`full`): buttons, chips, nav links, the header search field, the sort select, toast actions, search tabs. Containers use the 12px `md` corner (posters, cards, menus, toasts, palette options, person rows) or the 20px `lg` corner for large floating or hero objects (search palette, hero poster). Inputs and small menu items use the 6px `sm` corner, which is also the focus-ring radius. Round dots (5 to 10px) mark ratings and separate metadata. Borders are always 1px Paper hairlines.

## Components

### Buttons
Pill-shaped, confident, quiet until pressed.
- **Shape:** full pill; 44px tall (`md`) or 34px (`sm`); icon-only versions are square at the same height.
- **Primary:** Ember fill, Ink 950 label at 600 weight, 20px side padding. One per view.
- **Secondary:** Paper at 8% fill with a hairline border; hover deepens to 14% and the strong hairline.
- **Ghost:** transparent, Dim House Grey text; hover fills Paper 8% and brightens the text.
- **Pressed toggle** (Favorite, Watchlist): Ember Haze fill, Ember text, Ember border at 50%.
- **Motion:** colour transitions 200ms ease-out; press scales to 0.97 in 120ms. Disabled at 45% opacity.

### Chips
- **Style:** transparent pill, 32px min height, strong hairline border, Dim House Grey text at 14px.
- **State:** hover brightens text and border to Paper 30%; pressed is a solid Paper fill with Ink text. The removable variant is Paper 8% fill without a border.

### Cards / Containers
- **Corner Style:** 12px.
- **Background:** Ink 900, hover Ink 850 (person rows); posters sit on Ink 850.
- **Shadow Strategy:** flat; see Elevation.
- **Border:** 1px Hairline, Strong Hairline on hover.
- **Internal Padding:** 16px.

### Inputs / Fields
- **Style:** 44px tall, Ink 900 fill, Strong Hairline border, 6px corner, 14px text, Usher Grey placeholder; label above at 12px, 6px gap.
- **Focus:** border turns Ember with a 3px Ember Haze halo (no outline).
- **Error / Disabled:** Soft Alarm border and 12px Soft Alarm message.

### Navigation
- **Header:** fixed, transparent over heroes, turning to glass (Ink 950 at 72%, 16px blur, hairline bottom) once content scrolls under it; 200 to 320ms transition. Nav links are 36px pills in Dim House Grey, Paper on hover or current. A 280px pill search trigger shows a key hint; the Sign in button is a 38px Paper pill with Ink text at 600 that turns Dim House Grey on hover.
- **Menus:** Ink 850 glass at 92%, 20px blur, 12px corner, Float shadow.
- **Mobile:** burger sheet below 900px with 20px links divided by hairlines; solid Ink 900 bottom tab bar below 768px, 48px targets, 11px labels in Usher Grey, the active label in Paper and its icon in Ember.

### Poster (signature)
2:3 frame, 12px corner (20px in heroes), Ink 850 base, inner hairline. When no TMDb image exists, or the image fails to load, it renders the **typographic poster**: a vertical Ink 800 to Ink 900 gradient lit by one Ember radial at the upper right (20% alpha) and the title in Figtree 600 at the bottom (clamped to five lines), nothing else. On a movie card with a typographic poster the caption title is visually hidden (kept for screen readers) so the title never appears twice; year and rating stay in the caption. The fallback is a designed state, not an error.

### Spotlight lift (signature interaction)
On hover (hover-capable pointers only) or keyboard focus, a poster card rises 4px and an Ember glow fades in behind it, both 200ms ease-out, while its title brightens from Dim House Grey to Paper.

### Ranked rail
The Rail's `ranked` variant (Home's Top rated) sets a large Figtree 600 numeral (44 to 64px fluid, tabular, 0.8 line height, -0.04em, right-aligned in a fixed 54 to 76px column) beside each poster in Muted Ink (`ink-500`). It turns Ember on hover or focus within the item, 200ms ease-out. The numeral is aria-hidden; the list order carries the meaning.

### Genre tiles and avatars
Genre tiles are 148px Ink 900 cards (112px on phones) with a hairline, a 12px corner, the genre in Figtree 600 at 20px, a 5px Ember dot in the meta row and a fanned stack of three small posters at the upper right; hover lifts 2px and fans the stack. Avatars are Ink 800 circles with an inner hairline and the same upper-right Ember radial behind Paper initials.

### Dataset label
When the database was built from the dev sample, the footer carries the label (for example "Dev sample · N films") in Dim House Grey sans so a partial catalogue is never mistaken for the full one. In the footer a 6px Ember dot precedes it as a status marker; the label text itself is never Ember.

### Rating
Mono figure beside a 6px Ember dot (10px at the large 24px size), a half-size "/10" in Usher Grey and vote counts at 12px. A 3px Ember bar on a Strong Hairline track shows the score proportionally. No doughnuts or stars.

### Your rating (input)
Ten 28px segments (6px corners, 4px gaps, up to 320px wide) under the movie hero actions, labelled "Your rating" with the chosen score in mono. Unset segments are Strong Hairline; segments up to the score fill Ember, and a hover preview uses Ember Strong. It is a radio group: arrows and Home/End set the score, Delete clears it, and a "Clear" text button appears once rated. Repeated changes replace one toast instead of stacking.

### Card quick actions
Two 32px round buttons (watchlist, favorite) at the poster's upper right, Ink 950 at 78% with a Strong Hairline, revealed on hover or focus and riding the 4px spotlight lift. Pressed ones stay visible as a Paper fill with an Ink icon. On touch screens they are always shown at 30px. A rated film adds "You 8" to the card caption.

### Profile
Stat tiles (Ink 900, hairline, mono 28px figures), a ten-column score histogram whose most common score is the one Ember bar (the rest Strong Hairline), a genre list with thin Paper share bars, and director chips with avatars.

### Manage films (administrators)
A single-column form (up to 760px) beside the list of added films; they stack below 1024px. Name lists use a token field: 44px box, Ink 800 tokens with a 32px remove target, suggestions in a floating Ink 850 list. Errors sit under their field, clear on edit, and focus moves to the first one after a failed save. Delete asks for confirmation in place, not in a modal.

### Command palette
Glass panel (Ink 850 at 86%, 24px blur), 640px wide, 20px corner, over a blurred dark scrim. 60px input row at 18px, grouped results with 12px labels, 48px option rows whose selection is a Paper 8% fill, Ember match highlights, and a key-hint footer hidden on phones.

### Hero progress ticks
Five 48px ticks (32px on phones), 3px tall on a Strong Hairline track; the running tick fills with Paper over the slide duration, completed ticks rest in Usher Grey.

## Do's and Don'ts

### Do:
- **Do** separate surfaces with Ink tone steps and a 1px Paper hairline (8% or 16%).
- **Do** keep Ember to the primary action, focus ring, rating dot/bar, pressed toggles and match highlights, at about 5% of a screen or less.
- **Do** put Ink 950 labels on every Ember or Paper fill.
- **Do** set years, runtimes, ratings and vote counts in JetBrains Mono with tabular figures.
- **Do** set film, person and page titles in Figtree 600 with -0.025em to -0.03em tracking.
- **Do** render the typographic poster whenever an image is missing, at the same 2:3 ratio and corner: Ink, one Ember light and the title only, with the card caption's title visually hidden.
- **Do** light every image-less surface from the upper right with a single Ember radial.
- **Do** use the 120 / 200 / 320ms ease-out durations, all of which collapse to 0 under reduced motion.

### Don't:
- **Don't** use blue gradients, rating doughnuts or star rows, or neon edge glows.
- **Don't** put glass or backdrop blur on resting panels or the mobile tab bar; it belongs only to the scrolled header, menus and palette.
- **Don't** tint posters, genre tiles or avatars with per-title or per-genre hues.
- **Don't** add drop shadows to resting cards or panels.
- **Don't** use white text on Ember.
- **Don't** set controls or labels in Figtree.
- **Don't** introduce a second accent colour in the UI; Lagoon is reserved for charts.
- **Don't** show rail arrows when the track fits without scrolling.
- **Don't** put uppercase tracked labels or eyebrows above headings.
