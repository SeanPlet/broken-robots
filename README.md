# Broken Robot Studios website

The website of Broken Robot Studios, an independent game studio in South
Africa, at <https://brokenrobotstudio.co.za/>. The studio has a home page, and
each game has a page of its own, in its own style:

| Address                | Page                                                 |
| ---------------------- | ---------------------------------------------------- |
| `/`                    | The studio: its games, its story, community, contact |
| `/once-upon-a-doodle/` | **Once Upon a Doodle**                               |
| `/go-fetch/`           | **Go Fetch!**                                        |
| `/haikona/`            | **Haikona!**, only with unreleased games switched on |
| `/privacy/`            | What the website and each game do with information   |
| `/games.json`          | The public facts about each game, for other tools    |

Links to sections of the old one-page site (`/#gallery`, `/#press` and so on)
go on to Once Upon a Doodle's page. `/#story` is the studio's story.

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

### Unreleased games

`npm run dev` also shows games that are not on the live site yet: at the moment
**Haikona!**, at <http://127.0.0.1:5173/haikona/>. The build that is published
has nothing of them in it.

```powershell
npm run dev:live             # the site as visitors see it
npm run build:unreleased     # the whole site with unreleased games, in dist-unreleased/
npm run preview:unreleased   # http://127.0.0.1:4174
```

[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#unreleased-games-the-feature-toggle)
explains the toggle, and how to release a game.

## Where things are

| Path                                  | What it is                                                                          |
| ------------------------------------- | ----------------------------------------------------------------------------------- |
| `src/app/`                            | The page stage, page transitions, shared styles                                     |
| `src/platform/`                       | Routing, `<head>` tags, motion preferences, transitions                             |
| `src/components/`                     | Pieces every game can use: cards, badges, status lights, gallery, FAQ, requirements |
| `src/studio/`                         | The studio's own pages (home, privacy, 404), navigation, contact, footer            |
| `src/games/catalog.ts`, `registry.ts` | The game registry: every game's facts, and its lazily loaded page                   |
| `src/games/once-upon-a-doodle/`       | Once Upon a Doodle's page: theme, sections, art, media, page turn                   |
| `src/games/go-fetch/`                 | Go Fetch!'s page: theme, sections, dogs, media, its own way in                      |
| `src/games/haikona/`                  | Haikona!'s page, behind the feature toggle                                          |
| `src/platform/unreleased.ts`          | The feature toggle for unreleased games                                             |
| `unreleased/`                         | An unreleased game's share of `public/`                                             |
| `scripts/build/prerender.mjs`         | Writes each route's HTML after `vite build`                                         |
| `scripts/media/`                      | Brings each game's art, footage and facts into the site (see `docs/MEDIA.md`)       |
| `public/`                             | Files served under fixed names: share cards, logos, card loops, press kits          |
| `tests/`                              | Unit tests (`tests/unit`) and browser tests (`tests/e2e`)                           |
| `archive/`                            | The previous site's content and media, kept out of the build                        |

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) explains how the site fits
  together and how to add a game.
- [docs/MEDIA.md](docs/MEDIA.md) explains where every picture and video came
  from and how to make them again.
- [PROGRESS.md](PROGRESS.md) records the state of the work, its decisions and
  what is still open.

## Media

Everything a game's page shows comes from the game itself: its own art, icons
and logo, and pictures and footage recorded from the running game. The game
projects are only ever read, and recording happens in a temporary copy.

```powershell
npm run media:import      # the game's art and facts
npm run media:capture -- --look=room              # record footage (Godot)
npm run media:encode -- --work=<capture folder>   # cut and compress it
npm run media:press-kit -- --work=<capture folder>
npm run media:card        # its loop on the studio's home page
npm run media:go-fetch:encode -- --work=<captures> --game=<go-fetch checkout>
npm run media:go-fetch:press-kit -- --work=<captures>
npm run media:haikona:capture -- --game=<prototype> --work=<captures>
npm run media:haikona:art -- --game=<prototype> --work=<captures>
npm run media:haikona:encode -- --game=<prototype> --work=<captures>
npm run media:studio      # studio favicon, logo and share card
```

## Deploying

`.github/workflows/pages.yml` builds, tests and publishes the site to GitHub
Pages. It runs only when started by hand from the Actions tab. The custom
domain is set in the repository's Pages settings, and the workflow passes it
to the build as `SITE_URL`.

## Contact

hello@brokenrobotstudio.co.za
