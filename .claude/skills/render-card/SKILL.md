---
name: render-card
description: Draw the member card and the org QR card from real `@stottemedlem/qr` code with NO dev server, D1 or auth, and rasterize them through the same resvg + embedded-Fraunces path the Worker ships, which is the only way to see what a shared PNG, og:image or receipt attachment actually looks like. Use for any change to card artwork, layout or text fitting. `paint-check.mjs` additionally proves the card's WORDS are there the first time a real browser paints it cold, which every other loop here passes while a member is handed a wordless card. `variants.mjs` draws several edited copies of the card side by side on the same fixtures, for a design pass that must not touch the shipped code.
---

# Render the cards

    node .claude/skills/render-card/render.mjs --raster
    # then: bash .claude/skills/preview-screenshot/shot.sh \
    #         "file://$(pwd)/.card-preview/index.html" <out.png> 900 4000
    # and, for anything touching the card's typeface or how it is embedded:
    node .claude/skills/render-card/paint-check.mjs .card-preview/served-card-<case>.svg

In a FRESH WORKTREE run `pnpm install --frozen-lockfile` first: without
`node_modules` the rebuild step dies with `Command "turbo" not found` and
"@stottemedlem/qr failed to build", which looks like a card bug but is not.
Same after SWITCHING BRANCH in an existing checkout: `--raster` dies with
`Cannot find module '@resvg/resvg-wasm'` when the new branch added a
dependency the old `node_modules` lacks (hit 2026-10-26). Install, re-run.
A root `node_modules` being PRESENT proves nothing either: a worktree cut
from a checkout can have it and still die with `Cannot find package 'qrcode'
imported from .../packages/qr/dist/brand.js`, because the package-level
links under `packages/*/node_modules` are missing. `pnpm install
--frozen-lockfile` answers "Already up to date" and re-links them anyway;
run it once before deciding the card is broken (hit 2026-10-26).

Rebuilds `@stottemedlem/qr` (turbo-cached, ~40ms warm), draws every fixture,
and writes `card-<case>.svg`, `served-card-<case>.svg`, `raster-*.png` and an
`index.html` contact sheet showing all three side by side. Screenshot that one
file and you have reviewed every case at once.

    --case A,B               fixture(s) to draw (default all)
    --time N                 with --raster: ms per render (the CPU budget)
    --set key=value          override one field, repeatable. The field is a
                             fixture key, not a card word: `organizationName`,
                             not `org` (member fields: memberName,
                             organizationName, hearts, recruits, periodText,
                             lapsed, joinUrl, logoDataUri; org card: joinUrl,
                             organizationName, title, hint, footer). An unknown
                             field is now an error — it used to render the
                             untouched fixture, which reads as the card
                             ignoring your input.
    --org-card               the ORGANISATION's qrCardSvg instead
    --raster                 also rasterize via the shipped resvg path
    --out DIR                default <repo>/.card-preview
    --no-build / --list / --help

Examples:

    render.mjs --list
    render.mjs --case LongNames --raster
    render.mjs --case WithLogo --set hearts=17 --set recruits=4 --raster

## Several names (or any field) side by side

`--set` takes one value per run, so a "do these names look like one set?"
check (the printed sheet, 2026-09-22) is a loop, one `--out` per value, then
one page of the rasters. No PIL here: shrink with `sips`.

    S=$SCRATCH; i=0
    for n in "Ola Li" "Håkon Martin Gullord Krogh" "Anne-Margrethe Wollertsen Bjørnstad"; do
      i=$((i+1)); node .claude/skills/render-card/render.mjs --case WithLogo \
        --set "memberName=$n" --raster --out $S/c$i $([ $i -gt 1 ] && echo --no-build)
      sips -Z 500 $S/c$i/raster-card-WithLogo.png --out $S/s$i.png
    done
    echo "<body style='margin:0;display:flex;gap:10px'>$(for j in $(seq $i); do echo "<img src=s$j.png>"; done)" > $S/sheet.html
    bash .claude/skills/preview-screenshot/shot.sh "file://$S/sheet.html" $S/sheet.png 1600 600

## The three columns, and what each one proves

| column | what it is | what only it catches |
|--------|-----------|----------------------|
| inlined in a page | the SVG inlined into HTML, browser draws it with the page's loaded Fraunces | real variable-weight text; how min-side and the marketing page show a card |
| **as served** | `served-*.svg` in an `<img>` | the card **set in Georgia**, because an `<img>` fetches no webfont |
| resvg | the shipped rasterizer | a missing embedded font (text draws as *nothing*), a logo referenced by URL |
| skeleton | `memberCardSkeletonSvg` inlined | that the waiting card still matches the drawn one (same field, heart in the same place) |

The sheet's ground is the page's own cream (`--sm-bg`, #faf6ee), because a
card is judged on the ground it lies on: the footer's cream field is a shade
under the page, and only the edge and shadow keep the card an object. The
skeleton is inlined and cannot be loaded as an SVG file: it carries a bare
`data-card-heart` attribute for the page's pulse, which an XML parser
rejects.

**The middle column is the one most surfaces actually are.** The back office
shows the QR card as an `<img>`, a club's own website hot-links it as an
`<img>`, and a mail client shows the member card as one. An SVG loaded that way
fetches no webfont at all, so the font must ride INSIDE the file
(`apps/backoffice/src/lib/cardFont.ts` puts it there, and the routes that serve
a card call it). Miss that and every card silently falls back to Georgia while
the inline column, on a page that has Fraunces loaded, looks perfect. That is
exactly the regression the QR card would have shipped when it moved off system
sans (2026-09-10).

The skill reproduces that injection rather than importing it, because
`cardFont.ts` gets its bytes from a Vite `?inline` import that plain node
cannot resolve. If the shipped `@font-face` changes, change it here too.

## Why `--raster` is the pass that counts

**resvg applies no variable font axes.** Since 2026-09-01 the embedded
Fraunces.ttf is a STATIC instance at the website's brand cut (wght 650,
SOFT 50, opsz 36) and every font-weight in the card SVG is 650, so browser and
raster track each other closely — but resvg still ignores axes, features and
weights entirely, so any future weight/axis idea must be baked into the font
file, never expressed in the SVG. `memberCardSvg`'s width estimate stays a
deliberately wide 0.57 em per character (calibrated against the old Black
cut); if you retune it, retune it against `--raster` output, never the
browser.

The rasterizer also has no system fonts and cannot fetch anything, so this pass
is what catches a missing embedded font (text renders as *nothing at all*) and
a logo referenced by URL instead of carried as a data URI.

resvg likewise ignores `font-variant-numeric` and `font-feature-settings`
(tested 2026-09-01 trying to force lining figures): OpenType features cannot be
toggled at all — and a browser WOULD honor them, so such attributes silently
split Storybook from the shipped PNG. Solve glyph-placement problems with
geometry (the embedded Fraunces' digit ink spans ~0 to 0.72 em; measure real
extents with opentype.js against packages/qr/fonts/Fraunces.ttf,
or measure rendered pixels with pngjs), never with font features.

## `paint-check.mjs`: does the card still have its WORDS at first paint?

    node .claude/skills/render-card/paint-check.mjs <svg-file-or-url> [flags]

Exits 0 when every engine passed, 1 otherwise.

    --engine chromium|webkit|both   default both (webkit: npx -y playwright install webkit)
    --width N   CSS width to show the card at (default 384, what the pages cap at)
    --net N     download throttle kB/s, 0 = off (default 60, chromium only)
    --cpu N     CPU slowdown factor (default 6, chromium only)
    --at a,b,c  sample times in ms (default 400,1200,3000,8000,20000)
    --out DIR   keep the sample PNGs

Every column above is drawn by ONE browser with all the time in the world and a
warm font cache. A member is not. They get an `<img>`, over a phone network,
cold, and **an `<img>` is painted once**: whatever is on the card at that
moment is what they keep. So this loads the served SVG in an `<img>` over real
(throttled) HTTP with `no-store`, samples the picture over 20 seconds, and
asserts the one property a picture drawn once has to have:

> **the first paint must already be the settled paint.**

Anything that arrives after the first paint is something a reader can be left
without forever. Self-tested 2026-09-10 against a card rigged to finish late:
it fails, names the two PNGs, and exits 1.

### What it does NOT prove, and the hour it saves you

It was built after a member was handed a receipt card with a logo, a heart, a
QR code and **not one readable word** (specs/concepts/member-card.md). The
suspect was the typeface: a browser draws text INVISIBLY while it is still
resolving a face (`font-display` defaults to `block`), and a picture painted in
that window never gets a second chance. `apps/backoffice/src/lib/cardFont.ts`
now sets `font-display: swap` so the words are drawn in the fallback serif
instead of in nothing.

**That guard is not a reproduction.** The wordless state could not be staged in
either engine, and here is why, so nobody spends another hour on it:

- a **data-URI** face (what we ship) resolved before first paint in every run
  (chromium throttled to 60 kB/s and 6x CPU, and webkit);
- an **external** face fails *instantly* inside an SVG image (an SVG image may
  fetch no external resource), so it falls straight back to Georgia with no
  invisible window at all. A card rigged that way PASSES this check.

So a pending-forever face inside an `<img>` has no obvious way to be staged
locally.

**You no longer have to catch it locally.** Since 2026-09-10 the product
reports itself: `MemberCardFigure.astro` draws the card it was handed onto a
canvas, and a blank name strip goes to the operator as a Sentry issue tagged
`area: cards` (`src/pages/api/card-without-words.ts`,
specs/concepts/operational-alerting.md). So check Sentry for
**"a member card was drawn without its words"** before spending any time
reproducing. To exercise that detector, hand a real page a rigged card with
`drive-page`'s `--route` (worked example in its SKILL.md), which is also the
quickest way to see a genuinely wordless card at all.

If it ever IS reported in the wild, stop trying to reproduce the race and move
the pages off the SVG: `MemberCardFigure.astro` can embed `kort.png`, which the
Worker rasterizes with the font already in hand and cannot race at all.

## Prove a merge or rebase did not move the artwork

The card is drawn by code, so "did resolving that conflict change the picture?"
has an exact answer: render both sides and diff. `--out` is what makes it
possible, and it beats reading the layout arithmetic twice.

    cp -R packages/qr/src /tmp/merged-qr-src          # keep your resolution
    git checkout origin/main -- packages/qr/src/      # draw THEIR card
    node .claude/skills/render-card/render.mjs --out /tmp/main-cards
    rm -rf packages/qr/src && cp -R /tmp/merged-qr-src packages/qr/src
    pnpm --filter @stottemedlem/qr build
    node .claude/skills/render-card/render.mjs --out /tmp/rebased-cards
    diff -rq /tmp/main-cards /tmp/rebased-cards       # silence is the proof

Swap the whole `src/` directory, not just `memberCard.ts`: `index.ts` re-exports
what the file declares, so a half-swap fails to build and reads as a broken
resolution. Restore before doing anything else, and check `git status` says so.

Worth the four minutes whenever upstream touched the layout. This caught
nothing on 2026-09-11 (rebasing the wordless-card work onto the member-number
card, byte-identical), which is exactly the answer you want in writing before
you force-push.

## Where this fits among the other loops

| loop | proves |
|------|--------|
| `render-card --raster` | the artwork itself — layout, fitting, the embedded font, the shared PNG. No server. |
| `render-card variants.mjs` | several versions of the artwork on one contact sheet, from edited copies, no build; the design-pass loop |
| `render-card paint-check.mjs` | that the words are ON the card the first time a real browser paints it, cold and throttled, in two engines |
| Storybook (`pnpm story`, `MemberCard.stories.ts`) | the same artwork with real variable-weight text; the human review surface |
| `preview-screenshot` on `/medlemsbevis/<token>` | the artwork **in its page**, incl. the full-bleed / `max-width` sizing — needs `verify-public-routes/seed.sh` + a dev server |
| `verify-qr` | that the QR in the card decodes to the right payload |

Fixtures are fictitious on purpose (rendered cards end up in screenshots and
docs). Keep them in step with `apps/backoffice/src/components/MemberCard.stories.ts`
— same cases, different renderer.

`.card-preview/` is scratch output; write it to the session scratchpad with
`--out` if you would rather not leave it in the tree.

## What a render costs — check before putting one on a request path

    node .claude/skills/render-card/render.mjs --case WithLogo --raster --time 3

Measured 2026-08-31: **~310 ms per card** at the card's own width (~570 ms at
1024 px) on an M-series Mac — and unchanged (308 ms, re-measured 2026-09-01)
after the embedded font shrank from 360 KB to a 73 KB static instance, so the
cost is resvg's rendering itself, is per render, and does not amortize. A Cloudflare Worker is
slower still, while the rest of this app's requests sit at **10–80 ms CPU**
(`cloud-logs` → `cost`).

So one rasterization is roughly an order of magnitude more CPU than a whole
normal request, and a loop that renders per row scales straight into
Cloudflare's CPU limit — the browser shows **Error 1102, "Worker exceeded
resource limits"**, and the request is killed before it can log anything or
write down the work it finished. That is exactly what
`sendOwedReceipts` (a card PNG per owed receipt, called inline from the Vipps
webhook receiver AND the receipt page) did on staging on 2026-08-31: two owed
receipts ≈ 2 s CPU ≈ dead, and dying before recording the send kept them owed,
so every webhook retry repeated it.

Rule of thumb: rasterize at most once per request, and prefer a cron/queue or a
cached PNG for anything that could need several.

## Changing a type size on the member card

Every size on the card comes from ONE object, `TYPE` in
`packages/qr/src/memberCard.ts`: `{ name, title, middle, small }`. The card sets
text at those four sizes and no others, which is a product rule, not a style
choice (`specs/concepts/member-card.md`, "Four sizes, and no others"), so raise
a step or move a line to another step. Never write a size inline.

Three things break when a size moves, and only the last is visible:

1. **Two tests assert the sizes as literals** (`memberCard.test.ts`): the
   "four sizes and no others" test lists them, and the long-name test names the
   step a name lands on. They fail loudly, so trust them.
2. **The vertical math is hand-tuned around the old sizes.** `drawCard`
   centres a block of `nameAdvance + 30 + streakBlock` in the body, and the
   gaps in it (`RECRUIT_GAP`, the 10 under the heart) were picked for the sizes
   they separated. A bigger line makes the block taller, and a 200 pt heart
   leaves ~130 pt of slack: the card does not clip, it just gets tight.
3. **The step-down ladders decide what a long name looks like.** `fitScaled`
   walks the sizes given to it, so raising `TYPE.name` without putting
   `TYPE.title` in the name's ladder makes a long name fall a long way in one
   step (48 → 24 became 56 → 32 → 24 on 2026-09-10).

4. **The member's name wraps onto two lines, then three** (`fitMemberName`),
   and only then is cut. Three lines arrived with the print sizes
   (2026-11-02): at 68, "Anne-Margrethe Wollertsen Bjørnstad" has no two-line
   break that fits and was cut with "…". A bigger name size than 68 should
   re-check that three lines still fit the body above the footer.

**What a size is on paper.** The card is printed upright at credit-card size,
so its EDGE (720 units, `MEMBER_CARD_WIDTH - 2 * MEMBER_CARD_INSET`) is the
card's SHORT side, 53.98 mm, not 85.6. One unit is 0.075 mm, so
**points on paper = units x 0.2125**. The 2026-11-02 scale (52/36/24/18) prints
at 11 / 7.7 / 5.1 / 3.8 pt; the print scale that replaced it (68/48/34/28)
prints at 14.5 / 10 / 7.2 / 6 pt. Around 7 to 8 pt is the usual floor for
small print, which is about 33 to 38 units. Use the short side: taking 85.6 mm as
the width overstates every size by about 60% (done once on 2026-11-02).

Then draw **every** fixture (`--raster`, no `--case`) and look at
`LongNames` and `VeryLongOrgName`: the fixture you changed the size for is the
one that always looks fine.

**Raising `TYPE.title` or the logo costs the band's longest word.** The
organization's name has `right - corner - 28 - (left + logo + 22)` of room
beside a logo (about 380 with the 100 logo and the year at 48, less under
"STØTTET T.O.M."), and a word needs `letters × size × 0.57`. At 48 that is
13 letters: "Ungdomsorkester" (15) drops to the middle step and
"Ungdomssymfoniorkester" (22) to the small one, which is the accepted cost
(2026-10-26 at 36, again 2026-11-02 at 48).
The two-line test's name was changed to one whose most even break still
fits; check `wrapEvenly`'s cost (spread, plus 8 for a line opening with a
little word) before picking a replacement name, because the most even break
wins over the "og" rule, not the other way round.

**The line under the heart has almost no room to grow.** At `TYPE.title` (48)
"34 år som støttemedlem!" (23 characters) fits and "1. året som støttemedlem!"
(25) already drops to the middle step, so any longer wording renders visibly
smaller on every card. That is why it is two lines since 2026-12-20
(`headline` + `headlineRest`): `streakBlock` and `recruitBaseline` in
`memberBlock` both include the second line, and so must any change to it. Draw `WithRecruits` and
`Lapsed` as well: the lapsed wording has no exclamation mark.

## Before and after, side by side

A design change is judged against what ships, so render the fixtures into one
`--out` BEFORE editing and into another after, then put the rasters on one
page. The same `sips` + one-line HTML trick as above, two columns per case:

    S=$SCRATCH; node .claude/skills/render-card/render.mjs --raster --out $S/before
    # ...edit the card...
    node .claude/skills/render-card/render.mjs --raster --out $S/after
    for c in WithLogo VeryLongOrgName; do for w in before after; do
      sips -Z 600 $S/$w/raster-card-$c.png --out $S/$w-$c.png >/dev/null; done; done
    echo "<body style='margin:0;padding:10px;display:flex;gap:16px;background:#faf6ee'>$(
      for c in WithLogo VeryLongOrgName; do for w in before after; do
        echo "<div>$w $c<br><img src=$w-$c.png></div>"; done; done)" > $S/ba.html
    bash .claude/skills/preview-screenshot/shot.sh "file://$S/ba.html" $S/ba.png 1600 650

Send `ba.png` to the user: it is the one picture that shows the trade-off a
size change makes (which fixture grew, which one stepped down).

## Exploring colours or a layout twist without touching the shipped code

    node .claude/skills/render-card/variants.mjs --init A,B,C --dir $SCRATCH/alt
    # edit $SCRATCH/alt/card-A.ts, card-B.ts, ... (any change: colours, rules, fields)
    node .claude/skills/render-card/variants.mjs --dir $SCRATCH/alt [--case WithLogo,Lapsed]
    bash .claude/skills/preview-screenshot/shot.sh \
      "file://$SCRATCH/alt/out/index.html" $SCRATCH/alt/sheet.png 1640 3200

`--init` copies `memberCard.ts` once per name next to a `brand.ts` that runs
from outside the package (the `qrcode` import is the one thing that does not
resolve from there, and the copies need no build: Node 24 strips the types).
The draw pass renders every `card-<name>.ts` plus `current` (the built
package) through the same resvg + embedded-Fraunces path as `render.mjs`, on
`render.mjs`'s own fixtures, and writes one contact sheet. Used for the Fløte
palette (2026-09-04, by hand) and the five-way rules/colours review
(2026-09-21, which is when it became a tool). Keep a variant's edits in a
small script that string-replaces on a fresh copy and throws when a
replacement finds nothing: a variant that silently renders the original is
the trap.

Two things bite when editing a copy:

- A theme that inverts the card MUST give the QR modules their own colour:
  the code is drawn in the card's INK, and a cream ink on the white panel
  renders an unscannable blank (caught 2026-09-04 on the dark variant).
- resvg supports `<mask>` and `<clipPath>` (used for the ticket-stub notches),
  but a mask on the shadowed card rect cuts the shadow too. Fine for a notch,
  wrong for anything meant to keep the card's edge.

Every colour has its own constant, so a per-role palette is a plain object;
hex-swapping the finished SVG works for colour-only variants but not for
removing the band fill or changing a stroke. The palette itself is
`specs/concepts/brand-palette.md`.

What the 2026-09-21 review established about lines on a white card, so the
next pass starts from it: a rule at the card's `HAIRLINE` (#eee5d6, ~8% ink)
reads as no line at all in the raster; ~20% ink (#d9cdb9) reads as a soft
line; the `DEEP` band rule (~85%) reads heavier than the card's own edge. Two
rules that differ in colour, weight or extent read as a mistake, not a
hierarchy, and `INK` next to `DEEP` reads as one colour rendered
inconsistently. The five rendered alternatives and the research behind them
are at https://claude.ai/artifact/GvRhgKn3bkpoBs3MhQe3RB.

**Proving a colour is GONE: grep the emitted SVG for its hex, not the raster.**
Eyes miss a 2 px rule or a logo ring, and a raster cannot be searched:

    node .claude/skills/render-card/render.mjs --out $SCRATCH/x
    grep -l '#3d6b3f\|#c9d5c4' $SCRATCH/x/card-*.svg || echo none

Run it over EVERY fixture (no `--case`), because a colour can survive on the
one state you did not draw: the moss `LOGO_RING` only appears with a logo, and
the moss valid year only when the card is current (2026-09-09, taking the
green off the member card).

## The promotional material (added 2026-12-02)

    pnpm --filter @stottemedlem/qr build
    node .claude/skills/render-card/materials.mjs [outDir]
    # then screenshot <outDir>/index.html (default .card-preview/materials),
    # about 2300 x 2100, and decode the rasters:
    for f in .card-preview/materials/*-short-dark*.png; do
      node .claude/skills/verify-qr/decode.mjs "$f" --shrink; done

`render.mjs` knows the two cards only. `materials.mjs` draws the QR card and
every `materialSvg` kind (poster, square, story, banner, screen, button) for a
short and a long organization name, light and dark, each with its ground and
without (`backdrop: "none"`, files ending `-bare.png`, laid on a tinted strip
in the sheet because they are see-through), at the PNG widths the
public address serves, and prints the milliseconds each raster took (all under
100 ms on 2026-12-02, the A4 poster the slowest). Use it for any change to
`packages/qr/src/materials.ts`: a long name is where a layout breaks, and the
dark edition is where a code stops scanning (its white tile is the quiet zone).
The button has no code, so `decode.mjs` fails on it by design.

## The pictures without a code (added 2026-12-02)

    pnpm --filter @stottemedlem/qr build
    node .claude/skills/render-card/photo-cards.mjs [--banner f.jpg] [--logo f.png] [--name "..."] [--focus x,y] [--out dir]
    # then screenshot <out>/index.html (default .card-preview/photo-cards), about 1700 x 2800

Draws `photoCardSvg` (`packages/qr/src/photoCards.ts`): both looks (`photo`,
`header`) in all three shapes (wide, square, tall), short and long name, with
a photo + logo and with neither (the fallback: ink ground, heart in the
circle). Default banner is a marketing stock photo, default logo a drawn
stand-in. Rasters took 15-50 ms on 2026-12-02. To see them through the REAL
route instead, seed the local org with a photo banner
(`BANNER=<jpg> verify-public-routes/seed-images.sh`) and curl
`/bli-medlem/bakvendtland-skolekorps/qr?variant=photo-tall` etc.
In a full-page playwright shot of the Materiell story, the lower previews are
`loading="lazy"` and come out as empty frames: use a viewport as tall as the
page (`--viewport-size=1280,4300`).
