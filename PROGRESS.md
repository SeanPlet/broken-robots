# Progress: Broken Robot Studios website

This records how the site came to be: what was done, the decisions taken,
where every asset came from, how it was tested, and what is still open.

Last updated: 1 January 2027.

## 1 January 2027: a page for Haikona!, behind a feature toggle

- **Haikona! has a page**, `/haikona/`, built like Go Fetch!'s: the stage of its
  menu, what the name means, how to play, the cards, the twelve minigames, the
  animals, playing with friends, achievements, gallery, and where to get it.
  Cards are dealt over the screen on the way in.
- **It is not on the live site.** `npm run dev` shows it, with its card and
  its pig on the crossing on the home page. The published build has nothing of it
  (`docs/ARCHITECTURE.md`, "Unreleased games").

- **Its colour is the teal of its table**, which no other game here has: the bar
  at the top, the card on the home page and, lighter, the page itself.
- **The home page changed for every game, so this part goes live with the next
  release**: one road sign, "See the games", in place of one for each game, and
  the robot sits on a pavement instead of just above the road. Those on the
  zebra crossing really cross it now: they had been walking on the spot.

Check before it is released:

1. The page says the game is coming to Steam, Google Play and Huawei AppGallery,
   like the other two. So far it is a browser prototype.
2. Playing online with a four-letter code, the eight languages and the 24
   achievements are in the prototype, but not through any store yet, and the
   translations have not been checked by people who speak them.
3. Nothing is said about its price, ads or what it runs on, because none of that
   is decided. It has no press kit.

## 31 December 2026: a home for more than one game

Merged into `main` and deployed on 31 December 2026. The site
before it is kept on `backup/site-2026-12-31`.

- **The studio has its own home page**: the studio's robot, a road sign and a
  card for each game, the studio's story, community and contact. It belongs to
  the studio: at the owner's request no game gets more of it than another, so
  the robot is alone in the hero, as in the logo, and it wears its own colours:
  a teal robot and a white name on a street at night, not the tan and peach of
  Go Fetch!'s opening.
- **Once Upon a Doodle moved to `/once-upon-a-doodle/`**, otherwise as it was.
  New: its stores in the hero, questions and answers, the community link. Old section links go on to it.
- **Go Fetch! has a page**, `/go-fetch/`, in the game's own look, made from the
  running game: the dogs, care, the road, upgrades, looks, achievements,
  gallery, press kit. The hero says where to get it. The page was cut to about
  half its first length at the owner's request: keep new sections short.
  The words on it and on the home page are plain on purpose, also at the
  owner's request: say what a section is, no clever headings or closing lines.
- **Both games are at the yellow light**, "In development", at the owner's
  request, since the site is live before they are out. `status` and
  `statusLabel` in each `meta.ts` set it, and the wording about stores on each
  game's page follows ("Coming to" or "Get it for"). Everything else is written
  as it will be on the day. Store badges show an icon and a name, switched off
  until they have a link.
- **Shared pieces** (`src/components/`), a privacy page and `games.json`.
- **Fixed for every page**: prerendered pages used to arrive hidden until a
  script revealed them, and were thrown away and shown empty for a moment to
  anyone who prefers reduced motion.

| Decision                                                         | Why                                                                         |
| ---------------------------------------------------------------- | --------------------------------------------------------------------------- |
| A studio page and a page per game                                | There are two games now. This replaces the one-page decision of 18 December |
| No price is shown                                                | None is confirmed. The pages say one price, paid once, no ads               |
| Both games are shown on Steam, Google Play and Huawei AppGallery | The owner's plan for launch. To be true before a game is set to "released"  |
| Steam achievements and Cloud saves are not mentioned             | The game has achievements of its own. Say more once Steam's are in it       |
| No visitor counting                                              | No service has been chosen. One setting adds it (`docs/ARCHITECTURE.md`)    |

### Before a game is set to "released"

The pages say most of this already, so check each one on the day:

1. Both games are out in all three stores, and `storeLinks` in each `meta.ts`
   has the links, which switches the badges on.
2. Once Upon a Doodle runs on Android and Huawei tablets, with a finger and a
   pen. It is not on phones.
3. Go Fetch! on phones and tablets is free to play, videos are only shown to
   somebody who chooses one, and one payment removes them.
4. Each store page has a privacy policy, and what `/privacy/` says matches it.
5. Go Fetch!'s seven translations are checked by people who speak them.

The rest of this file is the record up to 18 December 2026. Where it says the
site is one page, the above replaces it.

## Status on 18 December 2026

The site is live at https://brokenrobotstudio.co.za/. It was merged into
`main` and deployed on 18 December 2026; later changes are made on a branch,
merged into `main`, and deployed by hand from the Actions tab. A few facts
only the owner can confirm, and the rest of the publishing steps, are listed
under [Before going live](#before-going-live).

## Done

### Repository

- Renamed the package to `broken-robot-studios-website` and rewrote the README
  and docs.
- Moved the Brickhold site's content, media and docs to `archive/brickhold/`.
  The whole previous site stays in git under the tag `brickhold-site-final`.
  See `archive/brickhold/README.md`.
- Replaced the micro-frontend apps, the optional backend and their scripts
  with one Vite app.
- Kept React, TypeScript, Vite, the GitHub Pages workflow and the custom
  domain setup. The workflow now uploads `dist/`.

### Architecture (`docs/ARCHITECTURE.md`)

- **Game registry**: each game's metadata (`GameMeta`) and a lazily loaded
  experience module. Metadata covers id, name, route, status, visibility,
  featured, thumbnail, logo, favicon, hero video and poster, store links, SEO
  and theme.
- `validateCatalog` runs in the build and the tests.
- Hidden games are not routed, listed or put in the sitemap.
- The game switcher appears only once there are two public games. Nothing
  shows a placeholder or "coming soon" slot, and there are no prev/next
  controls.
- **Per-game worlds**: each game brings its own theme (scoped by
  `html[data-game]`), layout, components, fonts, media and transition.
- **Transitions by destination**: Once Upon a Doodle's pages turn like a
  storybook page, with the game's pencil mascot walking across. The studio's
  missing page fades in. Reduced motion, or paused animations, get a quiet
  version.
- **One page**: `/` holds everything, top to bottom. The featured game's
  experience is the home page, so there is no separate game page and nothing
  to navigate between; the navigation scrolls to sections. A future public
  game that is not featured would get its own page at its route.
- **Prerendered pages**: `/` and `404.html` are full static HTML with their own head, share tags and schema.org data, then
  hydrated. A sitemap and `robots.txt` are written when `SITE_URL` is set.
- **Routing**:
  - Back returns to the previous scroll position.
  - `#section` addresses land below the navigation, with focus on the
    section.
  - Focus moves to the new page after a transition.

### The page

`/` is the whole site, top to bottom, in the game's own style. It opens with
"Broken Robot Studios presents" over the game's cinematic hero:

| Section                   | What it does                                                                                                                                                                   |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Hero                      | Real footage, muted autoplay loop, poster first, the game's logo, status "In development"                                                                                      |
| The bedtime story         | The game's opening lines typed into its speech bubbles; a 45-second film of one real night, as wide as the page                                                                |
| Storybooks                | The game's bookcase with all 9 real covers; keyboard-friendly; premise, opening and first prompts; no spoilers; no jumps                                                       |
| How a night works         | Five steps in the game's open book, each with real footage                                                                                                                     |
| Drawings change the story | The page as Dad first reads it, then drawn three ways (sword, banana, pizza), with the game's own lines for each                                                               |
| Try a doodle              | A sketchpad with the game's 16 crayons, S/M/L sizes and paint bucket; eraser, undo, redo, clear, save as PNG, keyboard                                                         |
| Endings and keepsakes     | Verified counts (9 books, 54 drawings, 46 endings, 41 stickers), 8 stickers, sharing                                                                                           |
| Gallery                   | 12 screenshots and a keyboard-friendly lightbox                                                                                                                                |
| Get the game              | "In development for Windows PC", no store page yet, facts, the 18 languages by flag and in their own words, and accessibility; store buttons appear only once real links exist |
| Press and creators        | Press kit (ZIP, 5.9 MB), one-line and one-paragraph descriptions, fact sheet                                                                                                   |

Every dark section is papered with the title room's own striped wallpaper,
lit by a warm lamp on alternate sides, with night blue where one section
meets the next. Dust drifts up through the lamplight and about the walls,
sparks rise from the hero's storybook, and the library's paper-star garland
glows star by star: the game's own room life (`room_life.gd`), drawn on a
canvas only while it is on screen, and still when motion is reduced or
paused.

Every speech bubble has its speaker's face beside it, Dad's on the left and
the child's on the right, looking at their own words. The bubble's tail turns
to point at the face. Each face is made at every size a screen draws it at
(58 to 174 px), so the browser never shrinks a big one, which blurred it.

Around it is the studio's frame, which the 404 page shares:

- at the top, the studio navigation: links that scroll to the page's
  sections, collapsing to a menu on small screens;
- at the end, the studio section ("one developer"), then contact (the
  email address, "Send an email" and "Copy address"). When no email app
  opens, "Send an email" and "Ask to hear when it's out" copy the address
  and say so;
- the footer: links, the "Pause animations" toggle and copyright.

### Quality

- **Accessibility**:
  - landmarks, a skip link and visible focus;
  - full keyboard use;
  - reduced motion respected, plus a remembered "Pause animations" toggle;
  - alt text on every picture that carries meaning (decorative art has empty alt text);
  - typed text has a full, screen-reader-only copy;
  - axe finds no WCAG 2.2 A/AA violations on any page, at desktop and phone
    sizes.
- **Performance**:
  - prerendered HTML, with the hero poster preloaded at high priority;
  - videos load only when needed, and never with Save-Data;
  - AV1, HEVC and H.264 versions of the hero;
  - lazy images in WebP;
  - per-game code split;
  - fonts self-hosted, with the game's fonts preloaded.
- **SEO**:
  - a title, description, canonical, Open Graph and Twitter card on each
    page;
  - schema.org Organization, WebSite and VideoGame data;
  - sitemap and `robots.txt`;
  - the 404 page is `noindex`.
- **Responsive**: checked at 390, 412, 768, 1024, 1280 and 1440 px wide.

## Decisions

| Decision                                                                     | Why                                                                                                                                                                                                                                                                                                                                                   |
| ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| One app with prerendering, instead of micro frontends                        | Faster first paint and full HTML for search engines; the registry gives each game its own module anyway                                                                                                                                                                                                                                               |
| One page, top to bottom, instead of a home page plus a game page             | The owner's choice (18 December): two pages felt like two separate websites. Nothing is duplicated                                                                                                                                                                                                                                                    |
| No pause button in the hero; the footer keeps "Pause animations"             | The owner asked to remove it. One pause control must stay: the hero video loops without end, and WCAG 2.2.2 requires a way to stop it                                                                                                                                                                                                                 |
| Transitions belong to the destination                                        | Entering Doodle's world should feel like Doodle; the studio's pages stay neutral                                                                                                                                                                                                                                                                      |
| The site's sketchpad never "recognises" anything                             | It would be fake. It says plainly that it isn't the game, and nothing leaves the device                                                                                                                                                                                                                                                               |
| Comparison uses sword, banana and pizza, not duck                            | The game gives the duck the same line as the pizza                                                                                                                                                                                                                                                                                                    |
| The comparison opens on the page as Dad first reads it                       | The owner's choice: the page before the drawing should be the first to choose. It is the game's own page and the game's own lines                                                                                                                                                                                                                     |
| Choices are laid over each other in shared rows, and only shown or hidden    | Switching books, steps or drawings used to move the words and resize panels (the owner saw it "spasm"). Now nothing moves                                                                                                                                                                                                                             |
| The film starts from anywhere on its poster                                  | Its button lifted on hover inside a centred box, which moved it from under the pointer and made it flicker                                                                                                                                                                                                                                            |
| The paint bucket is the game's own fill, ported (`doodle_fill.gd`)           | The owner asked for it. Same rules as the game: it finds the shape you clicked, closes small gaps, fills under the lines, and recolours crayon                                                                                                                                                                                                        |
| Walls use the title room's wallpaper, lamplight and the game's room life     | The owner found the plain sections after the hero bland. Carrying the hero's own wall and its dust down the page keeps it one room                                                                                                                                                                                                                    |
| No "Recorded in the game" labels on each clip                                | The owner's choice. The gallery and the film's caption still say where the footage comes from                                                                                                                                                                                                                                                         |
| Dad's and the child's faces beside their speech bubbles                      | The owner asked for it, so it is clear who is speaking. The game has no portraits, so each face is put together from the game's own character pieces in their neutral look; nothing was drawn. The tail turns to the face, as the game's tails do when the speaker is beside the bubble                                                               |
| The email buttons copy the address when no email app opens                   | An email link opens the computer's email app, if it has one. On the owner's PC email links go to Chrome, which has no email set up, so the buttons did nothing. If the page keeps its focus for 1.2 s after the click, no app opened: the site copies the address and says so. "Ask to hear when it's out" does exactly the same, with a subject line |
| The tab says only "Broken Robot Studios"                                     | The owner's choice (18 December). The game's name, the country and what the studio makes are still in the description, the share-card title, the structured data and the page's own headings, which is where search engines and share previews read them                                                                                              |
| The languages are shown as the game's picker shows them                      | Each by its crayon flag and its name in that language, in the picker's order: the picker's own reason is that anybody finds their own without reading any other. Each name is tagged with its language, and the press card and fact sheet list them in English                                                                                        |
| The press kit's fact sheet points at the one page                            | It still gave the old game page's address, which no longer exists. The kit was rebuilt from its own screenshots, so only the fact sheet changed                                                                                                                                                                                                       |
| No ending pages, keepsake cards, full-library or star views                  | They name endings or show ending progress                                                                                                                                                                                                                                                                                                             |
| "46 endings", not the "27" in the store document                             | Counted from the books themselves (distinct stars per book). The store document is out of date                                                                                                                                                                                                                                                        |
| No mention of music; footage has no sound                                    | Music licences are still open in the game's notes                                                                                                                                                                                                                                                                                                     |
| Voice is "Broken Robot Studios" or "one developer", never "we" or "our team" | The studio is one person                                                                                                                                                                                                                                                                                                                              |
| Source maps are off                                                          | Code comments quote the game's internal notes                                                                                                                                                                                                                                                                                                         |
| `vite preview` answers missing pages like GitHub Pages (404 and `404.html`)  | Local checks and tests see what visitors will                                                                                                                                                                                                                                                                                                         |

## Design references

The design follows the game, not a new direction.

- **Fonts**: Fraunces (weight 680, soft 100, optical size 40) and Nunito (640
  body, 850 bold), as in `ui/theme/story_theme.gd`.
- **Palette** (`story_theme.gd`):

  | Name  | Hex       |
  | ----- | --------- |
  | night | `#1b2035` |
  | wall  | `#263149` |
  | paper | `#f6e9d0` |
  | cream | `#fff4dc` |
  | ink   | `#352a25` |
  | wood  | `#795340` |
  | honey | `#d6a14d` |
  | leaf  | `#376849` |
  | dusty | `#506c89` |
  | red   | `#9a453c` |
  | focus | `#ffe27a` |

- **9-slice art**, drawn with CSS `border-image` at the game's slice margins:

  | Art                   | Slice             |
  | --------------------- | ----------------- |
  | buttons               | 34                |
  | paper panel           | 46                |
  | wood and night panels | 40                |
  | speech bubble         | 50                |
  | tools                 | 34                |
  | bookcase              | 44                |
  | shelf                 | 20 left and right |
  | focus ring            | 44, no centre     |

- **Crayon swatches** are the game's white `swatch.png`, tinted the way the
  game modulates it. The selected swatch has a ring at 1.22× and a dot at
  0.86×.
- **Brush sizes** are 4, 10 and 24 px on a 1024 × 768 page, as in the game.
- **Book covers**: the title box sits at (132, 94, 384, 148) on a 620 × 820
  cover, and the picture at (130, 302), 388 × 428, as in `bookcase.gd`.
- **Mascot**: the pencil sprite sheet is 8 × 2 frames of 160 px. Row 0 is the
  walk cycle, used in the page turn. Row 1 holds the letter-carrying frames,
  used by the contact card.
- The layout was checked against the game's own screenshots (title screen,
  book select, drawing page, library, sticker album, sharing).

## Asset sources

See `docs/MEDIA.md` for the full list and the commands that remake it.

- **Game art**: copied by `npm run media:import` from the game's
  `content/assets/`. Each file is listed with its source path in
  `src/games/once-upon-a-doodle/data/sources.json` (97 files).
- **Book text and counts**: read from `content/books/*/story.json` and
  `content/achievements/achievements.json` into `data/books.json`.
- **Hand-checked facts**: `data/facts.ts` notes the game file behind each one.
- **Studio logo and favicon**: the originals the previous site used, now in
  `src/studio/assets/`.
- **Game version**: commit `e98dfd5` on `feature/dialogue-audio`. The
  languages and their flags were read later, at `d300799` on the same branch.

Between the two, the game's art, books and stickers did not change: the
commits removed one unused story image (`telescope.webp`) and re-encoded the
studio splash film, which the site doesn't use. Re-importing at `d300799`
changed nothing but the languages.

No art was generated, redrawn or traced. The site's own drawings are vector
strokes the visitor makes in the sketchpad.

## Captured footage

Recorded with Godot's Movie Maker at 1920 × 1080, 30 fps, from a temporary
copy of the game. The game project itself was never changed.

| Take                                  | Used for                                                                               |
| ------------------------------------- | -------------------------------------------------------------------------------------- |
| `room`                                | Hero loop (4.6–18.5 s, 1 s crossfade), posters, share card                             |
| `night-knight`                        | The 45-second bedtime film, four "how a night works" clips, seven gallery shots        |
| `night-witch`                         | Two gallery shots (cauldron, cat)                                                      |
| `compare-sword`, `-banana`, `-pizza`  | "Drawings change the story"                                                            |
| `compare-duck`                        | Not used (same reaction as pizza)                                                      |
| Stills: `library`, `album`, `sharing` | "My storybooks", the sticker album and sharing, from the game's own visual-check looks |

The drawings in the footage are the game's own sample doodles, drawn stroke by
stroke on its canvas.

## Test results (18 December 2026)

- `npm run check`: all passing.
  - Prettier: clean.
  - TypeScript: no errors.
  - Unit tests: 49 passing. They cover the catalogue and routing, the
    transition plan, head tags and structured data, site URLs, the game
    facts against the generated data and the press kit, and the sketchpad's
    paint bucket (closed shapes, gaps, under the lines, recolouring, the
    paint's streaks), and the languages (the picker's 18, English first, real
    language tags, a flag for each, Arabic right to left).
  - Build and prerender: the page and the 404 page.
  - Browser tests (Playwright on Edge): 49 passing at 1440 × 900 and
    390 × 844, 1 skipped by design (the menu test runs on phones only). They
    cover:
    - the one page and every section on it, its tab title, the prerendered HTML, no second
      game page, and the 404 status;
    - the page turn from the 404 page back to the storybook;
    - navigation and hero links scrolling to sections, and `#section`
      addresses;
    - the phone menu;
    - bookshelf keys, the steps of a night and the comparison, each without
      anything moving as they change; the comparison opening on the page as
      Dad first reads it; the film starting from its poster;
    - the sketchpad (draw, undo, redo, keyboard drawing, save, the paint
      bucket, no mark left by a pointer), the lightbox and the press kit;
    - the hero's dust and sparks moving, and holding still with reduced
      motion; the footer's pause toggle (the only one);
    - each speaker's face beside their own words, in every bubble on show;
    - the 18 languages, by flag and in their own words, and in English on
      the press card;
    - both email buttons: the address they write to, the address copied
      when no email app opens, and the clipboard left alone when one does;
    - axe WCAG 2.2 A/AA on every page.
- Console errors: none on any page.
- **Measured load** (production build, local server, cache off):

  | Device and network                   | First paint | Largest paint | Layout shift | Transferred on load |
  | ------------------------------------ | ----------- | ------------- | ------------ | ------------------- |
  | 390 px phone, slow 4G, 4× slower CPU | 1.5 s       | 2.4 s         | 0.001        | 0.9 MB              |
  | The same phone at 3× pixel density   | 1.5 s       | 5.0 s         | 0            | 1.1 MB              |
  | 1440 px desktop                      | 0.2 s       | 0.2 s         | 0            | 3.0 MB              |

- **Bundles (gzip)**:
  - app: 77 KB JS and 2.8 KB CSS;
  - Once Upon a Doodle: 22.7 KB JS and 8.1 KB CSS;
  - page turn: under 1 KB each.
- Lighthouse itself was not run. The figures above were measured with the
  same throttling settings in Edge.

## Known issues

- The sticker album stills show "Earned on 18 December 2026", the day they
  were recorded.
- A page can't see an email app, so the email buttons' fallback is an
  inference from the page keeping its focus. An app that takes longer than
  1.2 s to come to the front gets the address copied as well, which does no
  harm.
- Safari and Firefox were not tested; Edge (Chromium) was. The newer features
  used are `<dialog>`, container query units and CSS `round()`. Current
  Safari and Firefox support all three, and `round()` has a fallback.
- While cleaning the working folder, `dist` was deleted, and with it the
  Brickhold upgrade-card source sheets, which were never committed to git.
  The originals are in the Brickhold game project
  (`Documents\brickhold\art\review\upgrade_cards_all.png`), and the cropped
  cards are in `archive/brickhold/media/upgrades/`.

## Before going live

These need the owner.

1. **The paintings of Dad and the child.** The game's store-readiness notes
   ask the owner to record where these two paintings come from and who holds
   their rights. They appear across the site (the hero, film, gallery, press
   kit and the faces beside the speech bubbles), so please confirm they may
   be published.
2. **Press kit permission.** The fact sheet in the zip says "Everything here
   may be used for coverage of Once Upon a Doodle." Confirm that wording, or
   change it in `scripts/media/once-upon-a-doodle/press-kit.mjs` and run
   `npm run media:press-kit`.
3. **Steam.** There is no App ID or store page yet, so the badges are off.
   When there is one, add it to `storeLinks` in
   `src/games/once-upon-a-doodle/meta.ts`.
4. **Social profiles.** None are verified, so none are shown. Add real ones to
   `studio.socials` in `src/studio/studio.ts`.
5. **Publishing.** Done: the branch was pushed, merged into `main` and
   deployed (18 December). Still open:
   1. Push the tag that keeps the Brickhold site:
      `git push origin brickhold-site-final`. Its commit is already in
      `main`'s history, so nothing is lost meanwhile.
   2. Rename the GitHub repository from `broken-robots` to
      `broken-robot-studios-website` (Settings → General). GitHub redirects
      the old address.
   3. Point the local clone at the new address:
      `git remote set-url origin https://github.com/SeanPlet/broken-robot-studios-website.git`.
      Optionally rename the local folder.
   4. After the rename, check that Settings → Pages still shows the custom
      domain `brokenrobotstudio.co.za` with HTTPS.

## Next steps

- Make the hero load faster on sharp phone screens. At 3× pixel density a
  phone fetches the 1920 px poster (171 KB) and the 1200 px logo, so over
  slow 4G its largest paint comes at about 5 s, against 2.4 s at 1×. A
  poster around 1280 px wide in between would help.
- Run Lighthouse and a quick Safari/iPhone check on the deployed site.
- Re-record the sticker album stills, if the date in them matters.
- When the game changes, re-run `npm run media:import` and re-check
  `data/facts.ts`. The unit tests fail if the counts and data drift apart.
- When the next game is ready, follow "Adding a game" in
  `docs/ARCHITECTURE.md`.
