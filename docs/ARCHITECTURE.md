# How the site fits together

One React app shows every page. Each game brings its own world with it: its
theme, layout, components, media and the transition that leads into it. The
studio supplies the frame around them: navigation, the studio and contact
section, the footer and the missing-page screen.

The studio's home page introduces every public game with a card. Each game
has one long page of its own, and the navigation scrolls to that page's
sections. A games menu in the navigation goes from one game to another.

## Pages and routing

| Address          | Page                                         |
| ---------------- | -------------------------------------------- |
| `/`              | The studio: games, story, community, contact |
| `/<game route>/` | A public game's page                         |
| `/privacy/`      | Privacy, for the website and each game       |
| anything else    | The missing page (`404.html`)                |

`resolvePage` (`src/games/catalog.ts`) turns a path into one of these pages,
and `pagePaths` lists every page to build. The route of a hidden game, or of an
unreleased one on the live site, is an ordinary missing page. The modules behind the studio's own pages are listed in
`src/app/pages.ts`; a game's comes from `src/games/registry.ts`.

### Old addresses

Until December 2026 the home page _was_ Once Upon a Doodle's page, so links to
its sections pointed at `/#gallery`, `/#press` and so on. `movedSections`
(`catalog.ts`) lists them. GitHub Pages cannot redirect, and a server never
sees what follows the `#`, so a small inline script in the home page's
`<head>` (`homeRedirect` in `src/platform/head.ts`) sends them on before
anything paints. `/#story` stays: it is the studio's story.

`src/platform/router.tsx` is a small history router:

- `Link` renders a real `<a href>` and follows it without reloading the page.
- Moving to another page saves the scroll position, so Back returns to it.
- A `#section` address scrolls to that section once it exists, and focuses
  it.

## The stage and transitions

`src/app/Stage.tsx` shows the current page. When the visitor moves to another
page:

1. `planStageChange` (`src/platform/transitions/plan.ts`) decides whether
   anything happens.
   - The first page appears at once.
   - Moving within the same page changes nothing.
   - Any other move plays the destination's transition.
2. The transition module loads. The destination game's experience is
   preloaded alongside it.
3. The transition covers the screen. Behind it, the page, its theme
   (`html[data-game]`) and its `<head>` change, and the scroll position moves.
4. The transition reveals the new page. Focus then moves to the address's
   `#section`, or to `main`.

Transitions are named in the game's metadata (`theme.transition`):

- Once Upon a Doodle uses `storybook-page-turn`, a paper page with the game's
  pencil mascot.
- Go Fetch! uses `fetch`: a ball bounces across, the dog runs after it, and
  the grass follows.
- Haikona! uses `deal`: cards are dealt over the whole screen, then fly off.
- The studio's own pages use its `fade`.

A visitor who prefers reduced motion, or who has paused animations with the
footer button, gets each transition's quiet version.

## Prerendering and hydration

`npm run build` runs `vite build`, then `scripts/build/prerender.mjs`. The
prerender step:

- builds `src/entry-server.tsx` for Node and renders each route with React's
  `prerenderToNodeStream`;
- writes a file for each of `pagePaths`, and `404.html`, each with:
  - its own `<head>` (`src/platform/head.ts`): title, description, share tags
    and schema.org data;
  - `data-game` on `<html>`;
  - preloads for its page's module, styles and fonts (React adds the first
    screen's pictures itself);
- writes `games.json` (`src/games/public-data.ts`): the public facts about each
  public game, and nothing else;
- adds `sitemap.xml` and `robots.txt` when `SITE_URL` is set.

Each page is written whole (`progressiveChunkSize` in `src/entry-server.tsx`).
By default React puts a page this long in a hidden block that a script reveals
later, which delays the first paint and leaves nothing without JavaScript.

`src/main.tsx` hydrates the prerendered HTML. `#root[data-path]` tells it which
route was rendered, so hydration matches even when GitHub Pages serves
`404.html` at some other address.

## The game registry

A game is two things.

### 1. Its metadata

`src/games/<id>/meta.ts`, listed in `gameCatalog` in `src/games/catalog.ts`.
It is plain data that Node can read (no React, no asset imports), shaped by
`GameMeta` in `src/games/types.ts`. It holds:

- id, name and route;
- status and its wording, which the lines about stores on its page follow;
- visibility (`public`, `unreleased` or `hidden`; see the next section);
- tagline and summary;
- its card on the home page: a loop, one line, its colours, and somebody from
  the game who looks over the top; and its words for the road sign at the top;
- each store it is on, and for what device;
- verified store links: until a store has one, its badge is shown switched off;
- thumbnail, logo, favicon, first-screen fonts, press kit;
- what it does with information, for the privacy page;
- SEO and share image;
- theme colour and transition.

`validateCatalog` checks it when the site is built and in the unit tests:

- ids and routes must be unique, well formed and not one of the studio's;
- store links must use https;
- a game that is not released cannot have a "buy" link;
- there must be at least one public game.

`src/games/platforms.ts` holds the stores' names and the light of each status.
In South Africa a traffic light is called a robot, so the site shows a game's
status as one: green only for something you can play now.

### 2. Its experience

`src/games/<id>/experience.tsx`, registered in `src/games/registry.ts`. It is
loaded only when a page needs it, and its default export renders the whole
themed page. It also exports:

- `navLinks`: the sections the studio navigation offers while the game is on
  screen;
- `ContactArt` (optional): artwork for the studio contact card, in the
  game's style.

A game's styles are scoped to `html[data-game="<id>"]`. They override the
studio's `--site-*` tokens, so the shared navigation, buttons and footer take
on the game's look without the studio knowing about any game.

A game that offers to write to the studio uses the studio's `useEmail`
(`src/studio/email.ts`), as the contact section does, so every email button
behaves the same. Its link opens the visitor's email app. If the page keeps
its focus for a moment after the click, no app opened, so the address is
copied and the note beside the button says so.

Where a game's own behaviour is brought to the web, its port sits apart from
the page, without the DOM, so it can be unit-tested. Once Upon a Doodle's
sketchpad paints with `sketch/fill.ts` (the game's paint bucket,
`core/drawing/doodle_fill.gd`) and `sketch/paint.ts` (its streaky paint,
`doodle_brush.gd`); `tests/unit/sketch-fill.test.ts` checks them.

### Unreleased games: the feature toggle

A game with `visibility: "unreleased"` is finished enough to look at, and not
on the live site. `showUnreleased` in `src/platform/unreleased.ts` is the
toggle:

| Command                      | Unreleased games | Written to         |
| ---------------------------- | ---------------- | ------------------ |
| `npm run dev`                | shown            | nowhere            |
| `npm run dev:live`           | left out         | nowhere            |
| `npm run build:unreleased`   | shown            | `dist-unreleased/` |
| `npm run preview:unreleased` | shown            | nowhere            |
| `npm run build`              | left out         | `dist/`            |

`SHOW_UNRELEASED=true` or `false`, in the environment or in a `.env.local`
file, wins over the command.

Where it is on, such a game is treated like a public one. Where it is off, it
is not just out of sight. Nothing of it is in the site's files:

- The toggle is a constant when the site is built (`define` in
  `vite.config.ts`), so the bundler drops everything behind it: the game's
  entry in the catalogue, its page in `registry.ts` and its transition.
- A live build never reads `src/games/<id>/` of a game in `unreleased/games/`
  (`withoutUnreleased`). The bundler would otherwise publish the pictures and
  clips of a page it had dropped.
- Its public files wait in `unreleased/`, which is laid out like `public/`.
  Only the development server and `build:unreleased` look in there.
- At the end of a live build, `prerender.mjs` reads every file it is about to
  publish. If one names a game in `unreleased/games/`, in its name or inside
  it, or is a copy of any of that game's files, the build fails.
- A build with the toggle on refuses to run when `SITE_URL` is set, and never
  writes to `dist/`, the only folder the workflow publishes.

The repository is a different matter: it is public, so anybody can read an
unreleased game's source and media there.

#### Releasing a game

1. Move `unreleased/games/<id>/` to `public/games/<id>/`.
2. Set `visibility: "public"` in its `meta.ts`.
3. Take `showUnreleased` off its lines in `catalog.ts`, `registry.ts` and
   `src/platform/transitions/index.ts`.
4. Move its tests out of `tests/e2e/unreleased/`, and bring the tests that
   count the games up to date.

### Shared pieces

`src/components/` holds what more than one game needs. Each is plain by
itself and takes its look from the page's `--site-*` tokens:

| Component                   | What it is                                                                                                                      |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `GameCard`                  | A game on the home page, entirely from its `meta.ts`                                                                            |
| `StatusLight`               | A game's status as a light                                                                                                      |
| `PlatformBadges`            | The stores a game is on: links once `storeLinks` has them, switched off until then                                              |
| `LanguageList`              | A game's languages, each by its crayon flag (`flags/`) and in its own words                                                     |
| `LoopVideo`                 | A silent loop that loads near the screen, plays on it, and stops for reduced motion                                             |
| `MediaGallery`              | Screenshots and films with a keyboard-friendly larger view; `shown` limits the grid, and an item can be labelled as concept art |
| `DriftRow`                  | A row wider than the screen that drifts by itself, and can be swiped, dragged or moved with the arrow keys                      |
| `Faq`, `SystemRequirements` | A game's questions and what it runs on                                                                                          |
| `Reveal`                    | Something that arrives as it scrolls into view                                                                                  |
| `DiscordLink`               | The one address of the community                                                                                                |

### Adding a game

1. Write `src/games/<id>/meta.ts` and add it to `gameCatalog`, behind
   `showUnreleased`. Start with `visibility: "unreleased"`: you see it while
   developing, and the live site has nothing of it. (`"hidden"` keeps a game
   out of sight everywhere.)
2. Write `src/games/<id>/experience.tsx` and register it in
   `src/games/registry.ts`. The registry refuses to start if a public game has
   no experience.
3. To give it its own transition:
   - add the id to `TransitionId` in `src/games/types.ts`;
   - add a loader to `src/platform/transitions/index.ts` (the `Record` type
     won't compile without it);
   - put the module in the game's folder.
4. Put files that need stable addresses (share card, logo, favicon, the card's
   loop) in `unreleased/games/<id>/`. Everything else is imported, so it is
   fingerprinted and cached.
5. Write the page as it should read on the day the game comes out, and add its
   store links then. Nothing is deployed before that.
6. Release it (see above). The home page's card, the games menu, the
   footer, the privacy page, the sitemap, `games.json` and the structured data
   all pick it up.
7. Run `npm run check`.

No cards, placeholders or "coming soon" slots appear for games that are not
public.

## Motion and accessibility

`src/platform/motion.tsx` combines the visitor's reduced-motion setting with
the footer's "Pause animations" button. The button's choice is remembered in
`localStorage`, and an inline script in `index.html` applies it before the
first paint.

The prerendered page cannot know either choice, so they are applied just after
hydration, in a transition: an urgent update there would make React discard
the prerendered page and show an empty one while its module loads.

Components ask `useMotion().still` before playing anything:

- the hero film shows its poster instead;
- looping clips stay on their first frame;
- the typed speech bubbles appear complete;
- the rooms' life (`room-life.tsx`: dust, sparks and glowing lights, after
  the game's `room_life.gd`) keeps its lights on but stops moving;
- Go Fetch!'s dogs sit still, its ball is put away, and its road waits for a
  place to be chosen instead of setting off by itself. Its
  achievements stay put, in a row to scroll.

Pages use landmarks and a skip link, and every control can be used with the
keyboard:

- the bookshelf and step tabs move with the arrow keys;
- you can draw on the sketchpad with the arrow keys and Space;
- the gallery lightbox is a modal `<dialog>` that returns focus when it
  closes.

## Styles

- `src/app/shell.css` holds the studio's tokens and the shared frame.
- Each game's `theme.css` loads after it, and so do its section styles.
- Fonts are self-hosted from Fontsource:
  - the studio uses DM Sans and Bungee;
  - Once Upon a Doodle uses the game's own Fraunces and Nunito, with its
    font settings;
  - Go Fetch! uses the game's own Nunito;
  - Haikona! uses the game's own Titan One and Fredoka.

## Visitor counting

None. `studio.analytics` in `src/studio/studio.ts` is `null`. Setting it to a
cookie-free service's script and site id adds the script to every page, and
the privacy page says so by itself.
