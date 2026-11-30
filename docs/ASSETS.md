# Website media

The website now uses the actual game captures and branding supplied by the user in `C:/Users/sean.pletschke/Downloads`. The originals remain untouched. Optimized derivatives are committed under `apps/shell/public/media/`, so Downloads and the Godot repository are not needed to run or build the site.

Run `node scripts/import-assets.mjs` to regenerate from the current user's Downloads folder, or pass an explicit source directory. Only the named source files in the importer are read. Screenshot content is preserved; no game visuals or logo details are generated or redrawn.

| Website media                             | Original download                  | Use                                                         |
| ----------------------------------------- | ---------------------------------- | ----------------------------------------------------------- |
| studio-logo.webp                          | broken_robot.png                   | Actual transparent studio logo in header, studio and footer |
| brickhold-logo.webp                       | brickhold_logo.png                 | Actual transparent Brickhold wordmark and swords            |
| intro-loop.webm / intro-loop.mp4          | brickhold_preview_720p.mp4         | Looping opening-scene background behind the Brickhold logo  |
| intro-poster.webp                         | brickhold_preview_720p.mp4         | First-frame opening still and video poster                  |
| portal.webp                               | 04_out_of_the_portal.jpg           | Retained original opening still                             |
| world.webp                                | 05_the_playground.jpg              | Retained original arena capture                             |
| playground.webp                           | playground.png (chat attachment)  | Playground Kingdoms card and The world gallery view         |
| windwhistle-mill.webp                      | windwhistle-mill.png (chat attachment) | Supplied WindWhistle Mill artwork in the Kingdoms collection |
| gameplay.webp                             | 03_build_mode.jpg                  | Build-mode gallery view                                     |
| funnel.webp                               | 07_barricade_funnel.jpg            | Barricade routing gallery view                              |
| battle.webp                               | 01_horde_through_traps.jpg         | Trap-lane gallery view                                      |
| hero-fight-07.webp                        | hero_fight_07.jpg                  | Hero combat gallery view                                    |
| guard-post.webp                           | guard_post.jpg                     | Blue Knight gallery view                                    |
| guardians.webp                            | 06_guard_post.jpg                  | Additional guardian capture                                 |
| hero.webp                                 | hero.jpg                           | Retained original player portrait                          |
| shardkeepers/*.webp                        | shardkeeper-knight.png / shardkeeper-archer.png / shardkeeper-mage.png / shardkeeper-engineer.png (chat attachments) | Individual portraits for the four Shardkeepers |
| cover.webp                                | cover_1260x1000.png                | Supplied cover, available for future use                    |
| brickhold-social.jpg                      | cover.webp                         | 1200 × 630 link preview for Brickhold                       |
| particle-brick-*.png                      | Original geometric sprites         | Transparent floating brick icons                            |
| banner.webp                               | banner_1920x480.png                | Supplied banner, available for future use                   |
| trap-roster.webp                          | trap_roster.png                    | Complete eight-defense reference sheet                      |
| enemy-roster.webp                         | enemy_roster.png                   | Complete eleven-enemy reference sheet                       |
| gameplay-loop.webp / gameplay-poster.webp | brickhold_gameplay.gif             | Optional combat animation and still poster                  |
| horde-loop.webp / horde-poster.webp       | horde_through_traps.gif            | Optional horde animation and still poster                   |
| horde-loop.mp4                            | horde-loop.webp                    | Pausable Defend gameplay preview                            |
| catalog/*.webp                            | trap_roster.png / enemy_roster.png | Individual in-game portraits for all nineteen cards         |
| upgrades/*.webp                           | upgrade-cards.png / upgrade-cards-extra.png (chat attachments) | Original icon medallions for all twenty-five upgrade cards |

The four Shardkeeper portraits were supplied in chat on 30 November 2026 in Knight, Archer, Mage and Engineer order. Each original 1200 × 1500 PNG is converted to an 800 × 1000 WebP at quality 88, without cropping or redrawing. The square card image areas use CSS object-fit: cover at center 55% to fill the frame without side bars; the source WebPs retain the complete portraits. Save the attachments with the `shardkeeper-*.png` source names above to regenerate them with the importer.

The individual roster crops exclude the baked titles, captions and margins. Columns start at x = 60, 517, 974, 1431, width 427px. Trap rows start at y = 196, 588, height 241px. Enemy rows start at y = 196, 739, 1282, height 427px. These bounds and every ID are recorded in the importer. Card copy, prices and roles follow the supplied sheets. Each tab displays the full corresponding roster as static cards, with the descriptions directly visible; there are no detail dialogs or pagination.

Upgrade icons come from the original 1280 × 1680 sheet and the additional 1280 × 1260 sheet supplied on 28 November 2026. Run `node scripts/import-upgrade-cards.mjs path/to/upgrade-cards.png`, then run it again with `path/to/upgrade-cards-extra.png` to regenerate all twenty-five lossless 116 × 116 WebP crops. The importer identifies the two sheets by their dimensions. Columns start at x = 152, 442, 732, 1022; rows start at y = 76, 496, 916, 1336 (the shorter sheet has only three rows). Names, effects, category colours and the six Rare badges follow the references. Text is rendered as HTML; the sheets' example current-run totals and upgrade-level dots are not presented as live game state on the website.

Knight School uses `upgrades/knight-school-corrected.webp`, taken directly from the replacement portrait supplied in chat on 29 November 2026. The supplied 156 × 132 PNG is cropped at x = 18, y = 5 to the 116 × 116 medallion and converted to lossless WebP without redrawing or resizing the face. The original `knight-school.webp` crop remains available; the separate corrected filename prevents sheet imports from overwriting the supplied replacement.

The retained WebP animations preserve all source frames, frame delays and looping: gameplay has 56 frames over 4660ms, horde has 70 frames over 4670ms. The Defend gallery uses an H.264 MP4 converted from the horde animation, with the matching first-frame poster. One muted, inline video uses its still poster and defers downloading until a visitor selects **Play gameplay**. **Pause gameplay** holds the current frame; playing again resumes from that point without replacing the media. Switching gallery views or changing a motion preference to reduce pauses playback. Returning to Defend starts paused. Fight uses the supplied still hero image.

The opening scene plays the supplied 18.5-second, 1280 × 720, 30 fps preview as a silent loop behind the logo. The capture already dissolves back into its first frame, so it loops untrimmed. `intro-loop.webm` is AV1 (SVT-AV1 CRF 51, visual-quality tuning, about 2.7 MB) for Chromium and Firefox; `intro-loop.mp4` is an H.264 High@3.1 fallback (CRF 31, faststart, about 3.1 MB) for Safari and older devices; the source was 7.5 MB. Both keep the source resolution and frame rate, drop metadata and use five-second keyframes. `intro-poster.webp` is the first frame at WebP quality 80 (69 KB), so the still and the start of playback match; it replaces the 174 KB `portal.webp` as the preloaded opening image. Run `node scripts/convert-intro-video.mjs path/to/brickhold_preview_720p.mp4` with FFmpeg 9 or newer (SVT-AV1 and x264) to regenerate all three; it defaults to the preview in Downloads, and an FFmpeg path can be passed second.

To regenerate the MP4 after importing media, run `node scripts/convert-gameplay-video.mjs` with FFmpeg 9 or newer on PATH, or pass its executable path as the first argument. The converter reads the committed WebP, so the original Downloads are not needed. FFmpeg is only needed for regenerating this asset, not for running or building the site.

WindWhistle Mill uses the image supplied in chat on 27 November 2026. The Playground Kingdoms card uses the replacement image supplied on 28 November 2026. Both images are converted to WebP at their original 1672 × 941 dimensions without cropping or redrawing. Save the attachments as `windwhistle-mill.png` and `playground.png` in the source directory to regenerate them with the importer. Both Kingdoms cards are labelled **Map artwork · In development**. The gallery's **The world** view shares the Playground map image and is labelled **Map artwork**.

Both logos preserve transparency. The Brickhold logo is cropped at x = 0, y = 128 to 1756 × 212 after width normalization, removing the baked “Defend the portal” tagline while preserving the original wordmark and swords. The importer repeats this crop. The favicon is a transparent crop of the actual studio robot's head; it is recorded as `faviconCrop` in the importer and written to `apps/shell/public/favicon.png`. The logo's spelling, **Broken Robot**, is used consistently in visible site copy.

Bungee and DM Sans remain self-hosted, with OFL notices beside their files under `apps/shell/public/fonts/`. The brick transitions, card frames, crystal decoration and raven postcard are code-drawn website decoration. The supplied logos and game imagery retain their original designs. No artwork or layout was extracted from itch.io or the inspiration websites.
