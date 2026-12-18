# Broken Robot Studios website

The website of Broken Robot Studios, an independent game studio in South
Africa, at <https://brokenrobotstudio.co.za/>. It currently features one game,
**Once Upon a Doodle**, and is built to take more games later without a
redesign.

The site is one page. `/` presents Once Upon a Doodle from top to bottom,
in the game's own style, and ends with the studio, contact and footer. The
navigation scrolls to sections of that page.

React 19, TypeScript and Vite. Every page is prerendered to static HTML and
then hydrated, and the site is served by GitHub Pages.

## Run locally

Needs Node 22.18 or later.

```powershell
npm ci
npm run dev        # http://127.0.0.1:5173
```

```powershell
npm run typecheck
npm test           # unit tests (node --test)
npm run build      # dist/: prerendered pages, assets, 404.html
npm run preview    # http://127.0.0.1:4173, answers like GitHub Pages
npm run test:e2e   # Playwright, desktop and phone sizes (builds first)
npm run lint       # Prettier check; npm run format fixes it
npm run check      # all of the above
```

Set `SITE_URL` when building for the real site. It adds canonical links,
absolute share URLs, `sitemap.xml` and `robots.txt`:

```powershell
$env:SITE_URL = "https://brokenrobotstudio.co.za"; npm run build
```

On Windows, the e2e tests use Microsoft Edge. Elsewhere they use Playwright's
Chromium, or set `TEST_BROWSER`.

## Where things are

| Path                                  | What it is                                                                    |
| ------------------------------------- | ----------------------------------------------------------------------------- |
| `src/app/`                            | The page stage, page transitions, shared styles                               |
| `src/platform/`                       | Routing, `<head>` tags, motion preferences, transitions                       |
| `src/studio/`                         | Studio navigation, studio section and contact, footer, 404                    |
| `src/games/catalog.ts`, `registry.ts` | The game registry: every game's facts, and its lazily loaded experience       |
| `src/games/once-upon-a-doodle/`       | Once Upon a Doodle's whole experience: theme, sections, art, media, page turn |
| `scripts/build/prerender.mjs`         | Writes each route's HTML after `vite build`                                   |
| `scripts/media/`                      | Brings the game's art, footage and facts into the site (see `docs/MEDIA.md`)  |
| `public/`                             | Files served under fixed names: hero video, share cards, logos, press kit     |
| `tests/`                              | Unit tests (`tests/unit`) and browser tests (`tests/e2e`)                     |
| `archive/brickhold/`                  | The previous site's content and media, kept out of the build                  |

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) explains how the site fits
  together and how to add a game.
- [docs/MEDIA.md](docs/MEDIA.md) explains where every picture and video came
  from and how to make them again.
- [PROGRESS.md](PROGRESS.md) records the state of the work, its decisions and
  what is still open.

## Media

Everything Once Upon a Doodle shows here comes from the game itself: its own
UI art, book covers, stickers and logo, and footage recorded from the running
game. Nothing is redrawn or generated. The game project is only ever read, and
recording happens in a temporary copy of it.

```powershell
npm run media:import      # the game's art and facts
npm run media:capture -- --look=room              # record footage (Godot)
npm run media:encode -- --work=<capture folder>   # cut and compress it
npm run media:press-kit -- --work=<capture folder>
npm run media:studio      # studio favicon, logo and share card
```

## Deploying

`.github/workflows/pages.yml` builds, tests and publishes the site to GitHub
Pages. It runs only when started by hand from the Actions tab. The custom
domain is set in the repository's Pages settings, and the workflow passes it
to the build as `SITE_URL`.

## Contact

hello@brokenrobotstudio.co.za
