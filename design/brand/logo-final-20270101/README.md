# HELP Math 2.0 final logo set

Peter chose this design (Option A1) on 2027-01-01. The local
app uses it as `apps/web/public/brand/help-math-logo-a1.png` and
`apps/web/app/icon.svg`. The home and lesson headers use the small icon,
`apps/web/public/brand/help-math-icon-a1.png`. If the artwork changes, give the PNG a new file name:
image caches keep showing the old picture when a name is reused.

Each hand is one continuous outline (`hand-path.txt`), so no finger joints show.
The helping hand has no fingertip dots. The student's hand stays larger than the
helping hand, and the plus sits between them.

| File | Use |
| --- | --- |
| `helpmath-logo-primary.svg` | Main logo, 64 px and larger |
| `helpmath-mark.svg` | App icon and avatars, above 64 px |
| `helpmath-mark-small.svg` | Small icon, 32 to 64 px, with a thicker outline |
| `helpmath-favicon.svg` | Browser tab, 32 px and smaller: student's hand and plus only |
| `helpmath-lockup-horizontal.svg` | Header on a light background |
| `helpmath-lockup-horizontal-dark.svg` | Header on a dark background |
| `helpmath-mark-one-color-ink.svg` | One-color printing |
| `helpmath-mark-one-color-reversed.svg` | One color, reversed |

Ready-made PNG sizes are in `png/`. `overview.png` shows the whole set.
To rebuild: `sh render.sh`. Edit `build.mjs`, not the generated files.
The drafts are in `../help-math-logo-20270101/`.
