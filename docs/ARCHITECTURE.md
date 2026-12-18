# How the site fits together

One React app shows every page. Each game brings its own world with it: its
theme, layout, components, media and the transition that leads into it. The
studio supplies the frame around them: navigation, the studio and contact
section, the footer and the missing-page screen.

The site is **one page**. The home page is the featured game's whole
experience, top to bottom, followed by the studio and contact. The navigation
scrolls to sections of that page rather than opening other pages.

## Pages and routing

| Address          | Page                                                                                                |
| ---------------- | --------------------------------------------------------------------------------------------------- |
| `/`              | The featured game's full experience ("Broken Robot Studios presents…"), then the studio and contact |
| `/<game route>/` | Only for a public game that is _not_ featured (there is none yet): its own page                     |
| anything else    | The missing page (`404.html`)                                                                       |

`resolvePage` (`src/games/catalog.ts`) turns a path into one of these pages.
`gamePath` says where a game lives: `""` (the home page) for the featured
game, its route for any other. The featured game's own route, and hidden
games' routes, are ordinary missing pages.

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
  pencil mascot. With one page, it plays when a visitor comes back from the
  missing page.
- The missing page uses the studio's `fade`.

A visitor who prefers reduced motion, or who has paused animations with the
footer button, gets each transition's quiet version.

## Prerendering and hydration

`npm run build` runs `vite build`, then `scripts/build/prerender.mjs`. The
prerender step:

- builds `src/entry-server.tsx` for Node and renders each route with React's
  `prerenderToNodeStream`;
- writes `index.html` and `404.html` (plus `<game route>/index.html` for
  any public game that is not featured; `pagePaths` lists them), each with:
  - its own `<head>` (`src/platform/head.ts`): title, description, share tags
    and schema.org data;
  - `data-game` on `<html>`;
  - preloads for its game's styles, fonts and hero poster;
- adds `sitemap.xml` and `robots.txt` when `SITE_URL` is set.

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
- status and its wording;
- visibility (`public` or `hidden`) and whether the game is featured;
- tagline and summary;
- platforms and verified store links;
- thumbnail, logo, favicon, hero poster and video;
- SEO and share image;
- theme colour and transition.

`validateCatalog` checks it when the site is built and in the unit tests:

- ids and routes must be unique;
- routes must be well formed;
- store links must use https;
- there must be exactly one featured public game.

### 2. Its experience

`src/games/<id>/experience.tsx`, registered in `src/games/registry.ts`. It is
loaded only when a page needs it, and its default export renders the whole
themed page. Its props say whether it is the studio home page (`"home"`,
where the hero says "Broken Robot Studios presents") or a page of its own
(`"game"`). It also exports:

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

### Adding a game

1. Write `src/games/<id>/meta.ts` and add it to `gameCatalog`. Start with
   `visibility: "hidden"` while it is unfinished: it is then unrouted, unlisted
   and kept out of the sitemap.
2. Write `src/games/<id>/experience.tsx` and register it in
   `src/games/registry.ts`. The registry refuses to start if a public game has
   no experience.
3. To give it its own transition:
   - add the id to `TransitionId` in `src/games/types.ts`;
   - add a loader to `src/platform/transitions/index.ts` (the `Record` type
     won't compile without it);
   - put the module in the game's folder.
4. Put files that need stable addresses (share card, logo, favicon, hero
   video) in `public/games/<id>/`. Everything else is imported, so it is
   fingerprinted and cached.
5. Add store links only once they exist.
6. Set `visibility: "public"`.
   - With two or more public games, the navigation's game switcher
     (`src/studio/GameSwitcher.tsx`) appears by itself.
   - The featured game is the home page; any other public game gets its
     own page at its route. Choose which game is featured with `featured`.
7. Run `npm run check`.

No cards, placeholders or "coming soon" slots appear for games that are not
public.

## Motion and accessibility

`src/platform/motion.tsx` combines the visitor's reduced-motion setting with
the footer's "Pause animations" button. The button's choice is remembered in
`localStorage`, and an inline script in `index.html` applies it before the
first paint.

Components ask `useMotion().still` before playing anything:

- the hero film shows its poster instead;
- looping clips stay on their first frame;
- the typed speech bubbles appear complete;
- the rooms' life (`room-life.tsx`: dust, sparks and glowing lights, after
  the game's `room_life.gd`) keeps its lights on but stops moving.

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
    font settings.
