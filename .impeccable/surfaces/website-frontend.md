---
version: 1
slug: "website-frontend"
primary_target: "website/frontend"
related_targets: []
---

# Surface: Kinora web app (website/frontend)

Scope and mode: the whole browsing app (home, movie, browse, search, person, lists, auth, about). Mode: Operate, with Experience moments on the home hero and the movie page. Code-led build.

Audience and job: course evaluators and the team demo the normalized SQLite database live; film fans find a movie fast and save it. Constraints: every item comes from SQL, labels stay honest about the historical dataset, images come only from TMDb (missing image = designed typographic poster), WCAG AA, 360 px to wide desktop.

## Direction contract

THESIS: A screening room. The films are the light, and the interface is the dark room around them. It refuses the category default of blue gradients, rating doughnuts, neon edges and glass on every panel.

OWN-WORLD: Ink 950/900/800 tonal layers with hairline borders. Paper text. One Ember spotlight used for focus, the primary action, the rating dot and the hover glow. Figtree SemiBold for film titles. Inter UI. JetBrains Mono tabular numbers for years, runtimes, ratings and votes. Posters at 2:3 with a 12 px radius. Glass only on the scrolled header and the search palette.

STORY: The visitor understands at once that this is a film catalogue built on a real database. They search or browse by list, genre or person, open a film, follow its people, and save it to their favorites or watchlist.

FIRST VIEWPORT: Home. A full-bleed backdrop (about 78 vh) that falls off from an upper-right light source into Ink. Bottom-left (no kicker): a display title in Figtree SemiBold (44 to 72 px), a mono facts line, the rating, two lines of overview, a primary Ember "View film", then Watchlist and Favorite toggles. On the right on desktop, the film's poster (a typographic poster when TMDb has no image). Bottom edge: five progress ticks. Above everything, a transparent header with a search field showing the ⌘K hint. The top of the first rail peeks in at the fold.

FORM: Catalogue app with rails, grid and detail pages (TMDb information architecture). First on the ordered list. seed: none (pinned): "TMDb information architecture + Apple TV visual quality + Emil Kowalski modern minimalism … Dark theme … Large movie posters … Large hero banners".

Signature interaction: the spotlight lift. A focused or hovered poster rises 4 px while an Ember glow fades in behind it (200 ms, ease-out). Command palette with live grouped suggestions and full keyboard flow.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
