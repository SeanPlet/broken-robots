# Brickhold website archive

This is the editorial content and media of the previous version of this
website, which featured Brickhold. It is kept here because it may be useful
again. It is not part of the build, is never served, and nothing in `src/`
refers to it.

| Path                    | What it is                                               |
| ----------------------- | -------------------------------------------------------- |
| `content/site.json`     | The site's copy: introduction, studio and contact text   |
| `content/catalog.json`  | The field guide: traps, enemies, upgrades and kingdoms   |
| `media/`                | Logo, banner, battle scene, social card and catalogue art |
| `DESIGN.md`, `ASSETS.md` | That site's design notes and asset list                 |

## The complete previous site

The whole Brickhold site is preserved in git: the micro-frontend apps, the
optional backend for frontend, the scripts and the tests. The tag
`brickhold-site-final` marks its last commit.

```powershell
git switch --detach brickhold-site-final   # look at it, or run it
git switch -                               # come back

# Or bring single files back without leaving the current branch:
git restore --source brickhold-site-final -- apps/shell/src
```

The tag was made locally. If it is not on GitHub yet,
`git push origin brickhold-site-final` puts it there.

## Not in this archive

The upgrade-card source sheets were never committed to git, and were removed
from the working folder during this rework. The originals are in the Brickhold
game project, at `~/Documents/brickhold/art/review/` (`upgrade_cards_all.png`). The cropped
cards cut from those sheets are in `media/upgrades/`.
