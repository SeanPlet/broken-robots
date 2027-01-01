# Media: where every picture and video comes from

Each game's page is built from the game itself:

- its shipped art, icons and logo;
- pictures and footage recorded from the running game;
- facts read from its own files.

Nothing is redrawn, painted over or generated. The scripts only copy, crop,
scale, crossfade and compress. Sections 1 to 4 are about Once Upon a Doodle,
section 5 about Go Fetch!, section 6 about the studio.

**The game projects are read-only.** The scripts read them, or record from a
temporary copy, and never write to them. They do not copy its documents,
tools, builds or Steam files into this repository.

## The game version used

All art, facts and footage on the site come from the game project at
`~/Documents/once-upon-a-doodle` (the capture script's default), branch `feature/dialogue-audio`,
commit `e98dfd573d8e03a5b310f443c6baa336e6e89c12` (Godot 4.8). The languages
and their flags were read later, at `d300799f83587536e6c3d093626fab9b8e585ef2`
on the same branch; nothing else the site uses changed in between.

The capture copy records this source in `<work>/snapshot-source.txt`.

Re-check the facts in `src/games/once-upon-a-doodle/data/facts.ts` and the
counts below whenever the media is remade from a newer version.

## 1. Art and facts: `npm run media:import`

`scripts/media/once-upon-a-doodle/import-assets.mjs [--game=<project>]`

It copies the game's art into `src/games/once-upon-a-doodle/assets/`, as WebP:

- **`ui/`**: the 9-slice buttons, panels, speech bubble, tools, swatches, focus
  ring, pencil, paint and eraser, the bookcase and shelf, step stars, ending
  star/seal, the moon, the bunny, the pencil mascot sprite sheet and the logo.
- **`bedroom/`**: the title-screen wall, the library room, and
  `wall-tile.webp`: the title room's striped wallpaper (the wall right of
  its window, 522 px square at 1400, 250 in `title_room.webp`, nine stripes
  wide), with its light evened out and its edges blended so it repeats. The
  page's walls are papered with it.
- **`book/`**: the open book, a page leaf, and the nine covers, each
  composited with its picture the way the game's bookcase draws it.
- **`characters/`**: Dad's and the child's faces, shown beside their speech
  bubbles. Each is put together the way the game puts the person together
  (`ui/components/bedtime_person.gd`): the shipped pieces of their rig in
  `content/assets/characters/<dad|son>/` (body, head, the neutral face's eyes,
  mouth and brows) laid where `rig.json` puts them, then cut square round the
  head. Each is made at 58, 87, 116, 126 and 174 px, straight from the
  full-size crop: the face is drawn 58 px wide (42 on phones) at 1×, 1.5×, 2×
  and 3×, and the page's `srcset` takes the one that fits, as a browser
  shrinking one big picture blurs it. Neither is mirrored: as the game draws
  them, Dad looks right and his son looks left. The rig's `source/` paintings
  are not used.
- **`src/components/flags/`**: the crayon flags of the game's language picker
  (`content/assets/ui/flag_*.png`), one for each language offered, and the
  red and green badges that Chinese and Arabic show instead, with one of
  their letters on top (`ui/components/language_flag.gd`). Go Fetch!'s page
  shows its languages with the same flags.
- **`icons/`**, **`stickers/`**: the game's icons, and the eight stickers the
  site shows.

It also writes:

- `public/games/once-upon-a-doodle/`: the logo (PNG), favicon and 256 px
  icon, under fixed names for share cards and press use.
- `data/books.json`: each book's title, premise, opening lines and first
  prompts, read from `content/books/*/story.json`. It also holds:
  - the totals: 9 books, 54 drawings, 46 endings (counted as distinct stars)
    and 41 stickers;
  - the eight stickers' names, from `content/achievements/achievements.json`.
- `data/languages.json`: the languages the game's picker offers, in its
  order (`app/services/language.gd`): English, the source, then every
  language whose translation `content/locale/status.json` marks complete.
  Each has its name in that language, its English name, its web language
  tag, and its flag or badge, from `content/locale/languages.json`.
- `data/sources.json`: every file copied, as a pair of game path and site
  path.

These facts were checked by hand against the game. The source of each one is
noted in `data/facts.ts`:

- platform, input and language: `export_presets.cfg` and the store-readiness
  notes;
- accessibility settings: `ui/components/settings_menu.gd`;
- sharing: the sharing screen;
- the recogniser credit: `content/strings/credits.json`;
- "8 to 15 minutes" a night: `scenes/book_select/book_select.gd`.

The store-readiness notes still say "27 endings". That is out of date: the
books hold 46, and the site uses 46. The site says nothing about music, whose
licences are still open.

## 2. Footage: `npm run media:capture`

`scripts/media/once-upon-a-doodle/capture.mjs` records with Godot's Movie
Maker:

1. It copies the game project once into `<work>/snapshot`, skipping `.git`
   and `build`.
2. It adds the website's capture scene (`website_capture.gd` and `.tscn`) to
   the copy.
3. It writes an `override.cfg` there, so the window opens at 1920 × 1080.
4. It records at 30 fps to MJPEG at quality 0.96.

The capture scene plays the game's real screens, with the game's own sample
doodles drawn stroke by stroke on its canvas. It writes PNG stills and frame
markers beside each movie, in `<work>/out/`.

`--work` defaults to a folder in the OS temp directory. The Godot editor comes
from `--godot` or `GODOT`. The website's media was made with:

```powershell
$w = "<capture folder>"
node scripts/media/once-upon-a-doodle/capture.mjs --work=$w --look=room
node scripts/media/once-upon-a-doodle/capture.mjs --work=$w --look=night --book=knight --take=knight
node scripts/media/once-upon-a-doodle/capture.mjs --work=$w --look=night --book=witch --take=witch
node scripts/media/once-upon-a-doodle/capture.mjs --work=$w --look=compare --subject=sword --take=sword
node scripts/media/once-upon-a-doodle/capture.mjs --work=$w --look=compare --subject=banana --take=banana
node scripts/media/once-upon-a-doodle/capture.mjs --work=$w --look=compare --subject=pizza --take=pizza
# Stills from the game's own visual-check looks:
node scripts/media/once-upon-a-doodle/capture.mjs --work=$w --stills --look=library --books=12
node scripts/media/once-upon-a-doodle/capture.mjs --work=$w --stills --look=album --books=12
node scripts/media/once-upon-a-doodle/capture.mjs --work=$w --stills --look=sharing --book=witch
```

Notes on the captures:

- The game draws no debug overlays in these looks.
- The sticker album's stills show "Earned on" with the date they were taken.
- A `duck` comparison take was also recorded. It is not used, because the
  game gives the duck the same line as the pizza.

## 3. Encoding: `npm run media:encode -- --work=<capture folder>`

`scripts/media/once-upon-a-doodle/encode.mjs` needs ffmpeg with libsvtav1,
libx265 and libx264 on the PATH. `--only=<name>[,…]` remakes only the outputs
whose names start with that text.

Every cut is placed by the capture markers: movie frame = marker frame − 1,
measured. Crops of the 1920 × 1080 frame:

- the storybook's illustrated left page: `{ left: 72, top: 292, width: 876, height: 668 }`;
- the drawing page on the right: `{ left: 978, top: 300, width: 860, height: 650 }`.

| Output                                                        | From                                                                                                                                                                         | Format                                                               |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `public/games/once-upon-a-doodle/hero-room.*`                 | `room`, 4.6–18.5 s, the bedroom with the menu hidden, looped with a 1 s crossfade                                                                                            | AV1 WebM, HEVC MP4 (`hvc1`), H.264 720p MP4; 1920 and 960 px posters |
| `public/games/once-upon-a-doodle/share.jpg`, `thumbnail.webp` | The hero poster, with the game's logo on the share card                                                                                                                      | 1200 × 630 JPEG, 640 × 336 WebP                                      |
| `media/film/bedtime-story.*`                                  | `night-knight`: title, bedtime, book choice, drawing pages 1, 2 and 4, and the story pages that follow (lantern, bridge, dragon, shield, crown), cut to 45 s; no ending page | 1280 × 720 AV1 and H.264, no sound; poster on the drawn dragon       |
| `media/steps/{choose,prompt,draw,story}.*`                    | `night-knight`: one short clip per step of a night                                                                                                                           | 960 × 540 AV1 and H.264, with posters                                |
| `media/steps/keep-*.webp`                                     | `library` still: "My storybooks"                                                                                                                                             | WebP                                                                 |
| `media/shots/*`                                               | `night-knight` and `night-witch` stills; the `library`, `album` and `sharing` stills                                                                                         | 1600 and 800 px WebP                                                 |
| `media/compare/*`                                             | `compare-sword` blank page; each take's drawing (right-page crop) and its page in the story (left-page crop)                                                                 | WebP                                                                 |

The script writes a report of every output, with its source and timings, to
`<work>/encode-report.json`.

## 4. Press kit: `npm run media:press-kit -- --work=<capture folder>`

`scripts/media/once-upon-a-doodle/press-kit.mjs` writes
`public/press/once-upon-a-doodle-press-kit.zip` and
`data/press-kit.json`, which holds the zip's size and contents for the page.
The zip contains:

- the game's logo and icon, and the studio logo, as PNG;
- key art: the bedroom at 1920 × 1080, and the share card;
- 12 screenshots at 1920 × 1080, JPEG quality 88, from the same recordings;
- a fact sheet in plain text.

It contains only material the website already shows.

When the capture folder has been cleared away, the script takes the
screenshots from the kit it built before (the same recordings, byte for
byte), so the fact sheet can still be updated without recording again.

### Its card on the studio's home page: `npm run media:card`

`scripts/media/once-upon-a-doodle/card.sh` cuts nine seconds from the film
above (the green dragon, drawn and then in the story) into
`public/games/once-upon-a-doodle/card.*`. `cutout.webp` is the game's own
bunny, from `assets/ui/`.

## 5. Go Fetch!

Recorded on 31 December 2026 from the game at commit `d4490b6`, in a temporary
copy, with isolated, made-up saves so that later places could be reached.

1. **Record.** `scripts/media/go-fetch/website_capture.gd` drives the game's
   real main scene. Its header has the command, and its jobs: the yard, each
   dog, the looks, a run, the screens, the road in four parts, and short clips
   of each thing the page talks about.
2. **Encode.** `npm run media:go-fetch:encode -- --work=<captures> --game=<checkout>`
   makes everything the page shows, and reads its facts (dogs, places,
   upgrades, achievements, looks, distances) from the game's own data files
   into `src/games/go-fetch/data/game.json`. `--only=` remakes parts of it.
3. **Press kit.** `npm run media:go-fetch:press-kit -- --work=<captures>` writes
   `public/press/go-fetch-press-kit.zip`: logo, icon, key art, 20 screenshots,
   the film and a fact sheet.

The yard and the dogs were recorded apart. Each dog sits by itself for 8.7
seconds (`--job=idle --breed=`): it breathes, wags, blinks, looks about and does
one of its habits, all with the game's own motion, and ends exactly where it
began. The encoder lays that on the picture of the yard and cuts it to the part
the dog moves in (`media/dogs/`). The page (`SittingDog.tsx`) plays it over the
same picture. The dogs used to follow the pointer; the owner prefers them like
this.

There is no concept art or mock-up on the page, and it says so. If one is ever
added, its `tag` in `MediaGallery` says so on the picture.

## 6. Haikona!

Everything on its page comes from the game's browser prototype
(`prototypes/dodge_this` in the game's own repository), which is only read.
Three scripts, in this order:

1. `npm run media:haikona:capture -- --game=<prototype> --work=<captures>`
   plays it in a browser one frame at a time and saves 30 pictures a second:
   four moments of a match, six seconds of each of the twelve minigames (the
   busiest of several it tries), the stage of the main menu, the lobby and the
   shop. Computer players are in all four seats. `--only=` records some of it.
2. `npm run media:haikona:art` makes the still artwork from the game's own
   models: the ten animals, plain and in the outfits of `outfits.mjs`; every
   kind of card, drawn by the game; and the logo, set as its menu sets it.
3. `npm run media:haikona:encode` cuts, scales and compresses all of that.
   `moments.json` says which frames the stills and the film are of.

The randomness is fixed, so a take comes out the same again. Where Playwright's
own browser is not installed, `CHROMIUM` names another.

The achievements' pictures, names and wording are the game's
(`art/achievements.json`), and so is the icon.

## 7. Studio files: `npm run media:studio`

`scripts/media/studio-assets.mjs` makes these from `src/studio/assets/`:

- the site favicon;
- the studio logo as PNG, plus 240, 480 and 960 px WebP copies;
- a 560 px WebP copy of each game's logo, for the home page;
- with `--art=<studio art folder>`, the home page's robot, lamps and lettering,
  the browser tab's icon and the studio share card, from the studio's approved
  colour art. The script repaints it: teal robot, steel joints, white name
  (`paints` holds the colours). The tan and brown original, and the dog in it,
  belong to Go Fetch!'s opening.

## What is left out, and why

The site never spoils an ending. These are excluded:

- **ending pages and keepsake cards**, which name the ending;
- **the full library and the stars views**, which show how many endings
  each book has been read to;
- **anything after a book's last drawing.**

The bookshelf shows each book's premise, opening and first prompts. It hides
its stars.

The gallery's introduction says its pictures were recorded in the game, at
1920 × 1080, and the film's caption says it was shortened and has no sound.
Each clip used to carry a small "Recorded in the game" label too; the owner
asked for those to go (18 December 2026).
