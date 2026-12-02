---
name: preview-screenshot
description: Render any local URL (marketing/backoffice dev or preview server) to a PNG via headless Chrome, then Read the PNG to see it. THE visual validation loop for UI work in this repo — use it instead of asking the user for screenshots or relying on the claude-in-chrome extension (often disconnected). Also how to put a screenshot in a PR (`pr-shots.sh`).
---
# Preview screenshot

`bash .claude/skills/preview-screenshot/shot.sh <url> <out.png> [width] [height]`

**Print layouts are proved as PDF, not as PNG** (added 2026-09-22 for the
member-card sheets):
`node .claude/skills/preview-screenshot/print.mjs <url> <out.pdf> [--wait ms]`
prints the page under print media with the page's own `@page` size and
backgrounds on, and reports the page count. Then Read the PDF (the Read tool
renders its pages). The count is the assertion a screenshot cannot make: 14
cards at ten a sheet (since 2026-10-26; six before) must be 2 pages, and an off-by-a-millimetre sheet height
shows up as a blank fourth page. Do not write a scratch playwright script for
this: a script outside the repo cannot import playwright (it is not a
workspace dependency; the drive-page pattern of reading it out of npm's `_npx`
cache is what print.mjs does), and that cost a detour the first time.

For Storybook, whose port is no longer fixed, start and address it with the
companion script instead of hand-rolling the plumbing:
`bash .claude/skills/preview-screenshot/story.sh start|port|ids [match]|url <story-id>|log|stop`
(see the Storybook section below).

**The app dev server's port is not fixed either.** This section used to name
only Storybook, which reads as though 4322 were dependable. It is not, and in a
repo worked in several worktrees at once it often is not free. Start the server
and ask for its port through `dev-logs`, never by hand:

    bash .claude/skills/dev-logs/devlog.sh start
    PORT=$(bash .claude/skills/dev-logs/devlog.sh port)
    bash .claude/skills/preview-screenshot/shot.sh "http://localhost:$PORT/<path>" out.png

**The failure mode is worse than a connection error (2026-09-22).** Running
`pnpm run dev` by hand and curling 4322 returned HTTP 500, because 4322 was
another worktree's server and 4322 was not where this one had landed. The real
server, on 4325, was serving the page perfectly. A 500 from a stranger's server
reads exactly like your own change breaking the page, and the fix for it is to
go looking for a bug that is not there. The dev server announces its real port
in its own first lines of output; `devlog.sh port` reads it back.

- Writes the PNG (default 1440×1200) and prints its path; Read the PNG to view it.
- Save output PNGs to the session scratchpad, not the repo.
- Widths ≥ 500: uses `/Applications/Google Chrome.app` with `--headless=new` —
  zero setup, no npm dependency. The PNG is the viewport, so pass a height
  taller than the page (e.g. 2600) for a full-page capture; excess height shows
  as body-background padding below the content. **If shot.sh hangs >120s**
  (headless Chrome can wedge on launch even when the URL curls fine, seen
  2026-08-13): `pkill -f Chrome-headless`, then use the playwright path
  directly at ANY width — it works for desktop too:
  `npx playwright screenshot --channel=chrome --viewport-size=1440,900
  --full-page <url> <out.png>`.
- Widths < 500 (mobile): macOS clamps Chrome windows to ≥500px even headless,
  so the script switches to `npx playwright screenshot --channel=chrome`
  (drives the installed Chrome; no browser download, npm package cached after
  first run) with true viewport emulation and `--full-page`. Two consequences:
  the PNG is always the whole page regardless of the height arg, and **a PNG
  wider than the requested width is proof of horizontal overflow** (check with
  `sips -g pixelWidth <png>`; equal widths = no overflow).
- Responsive checks: `... 375 812` (iPhone 12 mini), `... 390 844` (iPhone 14),
  `... 768 1024` (tablet), default desktop. Verify mobile PNGs' pixelWidth
  matches the requested width before judging the layout.
- **Mobile-Safari-SPECIFIC behaviour cannot be verified on this machine**
  (found 2026-08-28 fixing the "page opens scrolled down under the status bar
  when arriving from Vipps/an email app" bug). **READ THE OUTCOME AT THE END OF
  THIS BULLET FIRST: on 2026-09-10 the whole compensation was DELETED and the
  product now leaves scrolling entirely to the browser.** The history below is
  kept only as the diagnostic record, not as a description of shipped code: Chrome emulation only fakes the
  viewport size, not WebKit's toolbar-collapse/visual-viewport quirks, and
  `xcrun simctl` HANGS INDEFINITELY here (no usable CoreSimulator; kill it,
  don't wait). For such fixes, validate the layout/script landed via shot.sh +
  `curl | grep`, then say plainly that the real proof is the user opening the
  staging URL from the actual app handoff on their phone. Playwright's bundled
  WebKit is NOT installed and downloads a browser — don't reach for it without
  asking. Epilogue (2026-08-28): that bug's shipped-unproven fix (PR #55) was
  REVERTED — on a real phone it locked the page to the top. Known-bad pattern
  from it: a `pageshow` scroll-to-top (fires at load-complete, often seconds
  after the reader started scrolling, and `visualViewport.pageTop > 0` is true
  for ANY user scroll, so it yanks them back — and it's a no-op against the
  actual bug, where scrollY is already 0: the offset lives in WebKit's
  collapsed browser chrome, which no JS can expand). Research 2026-08-28
  (Apple forums thread 773770 + field reports): `viewport-fit=cover` and
  safe-area padding do NOT fix it; the one reported lever is body
  `min-height: 100lvh` (no flex, no JS) so even a short page has scroll range
  to snap the chrome back — reinstated CSS-only. On-device video (2026-08-28,
  iPhone Chrome, staging self-service page) then PROVED: the lvh range lets a
  manual scroll recover the top and nothing freezes, but the page still OPENS
  clipped, and #55's scrollTo(0,0) demonstrably did nothing (scrollY already
  0 — a no-op scroll doesn't re-seat the visual viewport). Next experiment
  shipped: an early (DOMContentLoaded + pageshow) `scrollTo(0,1); scrollTo(0,0)`
  nudge, guarded to bail after any touchstart or when scrollY > 0 so it can
  never yank a reader. On-device retest: the nudge did NOT cure the arrival
  clip either. When a mobile bug defies fixes like this, STOP guessing and
  instrument: PublicShell carries a staging-only
  (`SENTRY_ENVIRONMENT === "staging"`) `#vv-debug` overlay showing live
  scrollY / visualViewport pageTop/offsetTop/height / innerHeight /
  safe-area-top plus first-seconds timeline — ask the user for a screen
  recording and read the numbers off the frames. The overlay video SOLVED
  the diagnosis (2026-08-28, Proton Mail → Chrome iOS): ~150ms after load
  the LAYOUT viewport grows upward under the status bar (innerHeight
  683→757) with scrollY=0, pageTop=0, offsetTop=0 AND
  safe-area-inset-top=0 — no scroll offset exists anywhere, which is why
  every scroll-reset failed, and the default viewport-fit reports inset 0
  even while covering the status bar. Fix shipped from that data:
  `viewport-fit=cover` (makes the reported inset real) + main
  `padding-top: calc(3rem + env(safe-area-inset-top, 0px))` (absorbs
  exactly the covered area, 0 in the normal state), plus the nudge
  re-triggered on the real signature (innerHeight grew past its initial
  value) at 250–2000ms timers instead of DOMContentLoaded (which fires
  BEFORE the ~150ms growth). Third on-device video then DISPROVED both of
  those levers too: with viewport-fit=cover live, sat STILL read 0 while the
  viewport covered the status bar (WebKit's inset reporting lies in this
  state), and the programmatic scrollTo(0,1);scrollTo(0,0) dance visibly
  executed (scroll event at 257ms in the log) without re-seating the chrome
  — only a real finger drag does. The surviving approach (shipped): compute
  the covered area as the measured growth delta (innerHeight − initial
  innerHeight, clamped 20–120px) and apply it as `--sm-arrival-inset` top
  padding while untouched at scroll 0, withdrawing it only when innerHeight
  shrinks back. FIXED — fourth on-device video confirmed: heading below the
  status bar, pad 48→122 at ~150ms (the visualViewport resize listener
  catches the growth before the timers). The staging overlay is REMOVED from
  PublicShell; to instrument a future mobile mystery the same way, resurrect
  it from git history (search `vv-debug` in this file's log) and read the
  numbers off user screen-recording frames. To READ such a
  phone video: no ffmpeg here — dump frames with a Swift
  AVAssetImageGenerator script (see scratchpad pattern), then Read the PNGs.
  **OUTCOME 2026-09-10 (the current state of the code): all of it is GONE.**
  The user's call: the compensation was still weird in use, so the product now
  does nothing special about scrolling at all. `PublicShell.astro` has no
  arrival script, no `--sm-arrival-inset`, and no `min-height: 100lvh` body
  hack; marketing dropped `scroll-behavior: smooth`. What replaces it is plain
  spacing: generous top padding and a big bottom padding on every page, public
  and back office, so a clipped top or bottom still reads. The rule is now a
  spec, `specs/concepts/opening-a-page.md` (Active), which also covers
  reserving space for late-loading pictures (the member card carries an
  explicit `aspect-ratio`). **Do not reinstate any of the removed levers**
  without the user asking: four on-device videos and two reverts say the cost
  is real and the browser's own behaviour is the baseline. The only deliberate
  scroll left in the product is `LiveForms.astro` bringing a form's answer into
  view after a submit, which `specs/concepts/answering-an-action.md` requires.
- **Don't crop tall shots with `sips`** (hit 2026-09-01): `--cropOffset` silently
  does nothing in every flag order tried — the output keeps the full height while
  sips exits 0. For a page taller than one shot, just Read the full playwright
  `--full-page` PNG (legible up to ~4000px tall), or take a second viewport shot
  with a taller height arg via shot.sh.
- Typical loop (marketing, static): `pnpm turbo build --filter=@stottemedlem/marketing
  && pnpm --filter @stottemedlem/marketing preview --port 4399 &` → shot → Read →
  iterate. (astro preview serves `dist/` live, so rebuild + reload is enough;
  kill via `lsof -ti:4399 | xargs kill` when done.) Build via **turbo**, not a
  bare `--filter … build`: marketing imports workspace pkg `@stottemedlem/core`,
  which must build first — bare filter fails with "Rolldown failed to resolve
  import @stottemedlem/core". Fresh worktrees also need `pnpm install` first
  (node_modules is not shared across worktrees).
- Backoffice/UI loop (SSR app is auth-gated): don't fight the login wall — use
  Storybook in packages/ui. **In a fresh worktree, run
  `pnpm turbo build --filter=@stottemedlem/core --filter=@stottemedlem/db`
  BEFORE starting Storybook**: backoffice screen stories import workspace
  packages (`storyFixtures.ts` → `@stottemedlem/core`; screens also import
  `@stottemedlem/db`), and without a package's dist every backoffice story
  errors — "Failed to fetch dynamically imported module", or a red "Failed to
  resolve entry for package \"@stottemedlem/db\"" story box (primitives still
  render, so it looks story-specific). Building afterwards does NOT heal it —
  Vite keeps serving the failed resolution; kill and restart Storybook (hit
  2026-08-28, again with db 2026-08-28).
  **A worktree copied from another worktree can carry a STALE VITE CACHE** (hit
  2026-09-04): Storybook answers 200 on `/` but `index.json` is
  `{"entries":{}}` and `iframe.html` is a 500 whose ENOENT names the OTHER
  worktree's path (`…/worktrees/<gone>/node_modules/.pnpm/@storybook+builder-vite…`).
  Neither a rebuild nor a restart heals it: `lsof -ti:$PORT | xargs kill`,
  `rm -rf packages/ui/node_modules/.cache packages/ui/node_modules/.vite`, start
  again, and confirm `index.json` lists story ids before shooting.
  Since 2026-08-31 the root alias `pnpm story` (= `pnpm stories`) does the
  core+db pre-build AND starts Storybook in one go; the manual form is
  `pnpm --filter @stottemedlem/ui run storybook`.
  **There is NO fixed port** (2026-09-10, replacing the earlier 6007 +
  `--exact-port` rule): the package script is now a bare `storybook dev`, so
  Storybook takes a free port of its own (a random high one, e.g. 61736,
  verified 2026-09-10) and never collides with another worktree's. Do not pass
  your own `-p`, and never assume 6006/6007. **Passing `-p` is actively
  harmful now:** the interactive "Port N is not available. Would you like to
  run Storybook on port M instead?" prompt is guarded by `options.port != null`
  (`storybook/dist/core-server/index.js`), so it only appears when you supply a
  port, and it hangs a background start forever. With no `-p`, `detect-port`
  picks a free one silently and no prompt exists.
  **Use `story.sh` in this skill folder rather than hand-rolling any of this:**
  `story.sh start` (prints the port), `port`, `ids [match]`, `url <story-id>`,
  `log`, `stop`. It pre-builds core+db+qr, starts the server with `--no-open`,
  waits until `index.json` answers, and keeps its port/log state per worktree,
  so parallel sessions do not collide. Everything below that says `$PORT` is
  `$(story.sh port)`.
  Doing it by hand instead: read the port from the log you redirected stdout
  to, off the "Storybook ready!" box, with
  `PORT=$(grep -oE 'localhost:[0-9]+' /tmp/sb.log | tail -1 | cut -d: -f2)`
  (the line is `- Local: http://localhost:<port>/`, wrapped in box-drawing
  characters and ANSI colour, so match the URL, not the whole line).
  **`pnpm story` opens a browser tab for the USER but never for you** (the
  `--ci --no-open` flags came off 2026-09-10 so the user gets the tab).
  Storybook 10 suppresses the open itself in an agent session: `detectAgent()`
  in `storybook/dist/_node-chunks/chunk-WZ4KXKZB.js` reads `AI_AGENT` first,
  then `CLAUDECODE` / `CLAUDE_CODE` (plus cursor/gemini/codex/… vars), and
  `dist/bin/core.js` forces `open: false` when any is set. Claude Code sets all
  three, so a bare `storybook dev` started from a Bash call stays headless. Do
  not read "no tab appeared" as "auto-open is broken" (cost a confused detour
  2026-09-10): to see the user's behaviour you must clear all three
  (`env -u AI_AGENT -u CLAUDECODE -u CLAUDE_CODE npx storybook dev` DID open
  the tab, verified 2026-09-10). `story.sh` still passes `--no-open`
  explicitly rather than relying on that detection. The old hazard is gone with
  the fixed port: you can no longer curl 200 off another checkout's Storybook
  and shoot ITS stories.
  **Start it with `nohup … & disown`, NOT with the Bash tool's
  `run_in_background`** (hit 2026-08-31): backgrounded that way the task
  reports "completed, exit 0" while the server is dead and every later curl
  returns `000`, which reads as "Storybook is broken" rather than "nothing is
  running". From `packages/ui`:
  `nohup npx storybook dev --no-open --quiet > /tmp/sb.log 2>&1 & disown`, then
  wait for the "Storybook ready!" box, read `$PORT` out of that log (above),
  poll `curl -sf localhost:$PORT/index.json` until it answers, and confirm it
  lists YOUR story ids before shooting. (`story.sh start` does all of this.) Then shoot a story's iframe URL
  directly: `http://localhost:$PORT/iframe.html?id=<story-id>&viewMode=story`.
  **A story iframe can shoot BLANK** (hit 2026-09-10): `shot.sh` on that URL
  captured an empty cream page while the story was fine, because the story
  renders after the shot is taken. `drive-page` with a wait gets the real
  thing, and prints the console errors too:
  `node .claude/skills/drive-page/drive.mjs "<iframe url>" --console
  --viewport 1200x1400 sleep=3000 shot=<out.png>`. A blank shot is not
  evidence a story is broken; re-take it this way before believing it.
  Running Storybook did NOT dirty `package.json` / `pnpm-lock.yaml`
  (hash-checked before and after, 2026-08-31) — but `verify-workflow` warns it
  can, so hash them yourself rather than trusting either claim before a push.
  **List the ids before shooting — do not derive them from the component
  name:** `curl -s localhost:$PORT/index.json | python3 -c "import json,sys;
  print('\n'.join(sorted(json.load(sys.stdin)['entries'])))"`. Story TITLES in
  this repo are Norwegian while the components are English, so the obvious
  guess is wrong: `MemberListScreen.stories.ts` is
  `backoffice-medlemsliste--default`, NOT `screens-memberlistscreen--default`
  (cost a wasted shot 2026-08-31, and a wrong id renders a "Couldn't find story
  matching" error page that looks like a broken build). Ids otherwise slugify
  title + export: "Primitives/Button" + `Primary` → `primitives-button--primary`;
  "Backoffice/Opprett organisasjon" + `WithError` →
  `backoffice-opprett-organisasjon--with-error`. **A playwright shot of a
  COLD story is a blank page or a lone spinner** (hit 2026-08-31): playwright
  shoots at `load`, but a first-visit story still compiles/fetches its module
  after that. Add `--wait-for-timeout=4000` (and re-shoot if still blank —
  a warm story then renders instantly).
  **`shot.sh` does NOT avoid this, whatever an earlier note here claimed**
  (corrected 2026-09-11): its Chrome path passes `--headless=new --disable-gpu
  --hide-scrollbars --window-size --screenshot` and NOTHING that waits: no
  `--virtual-time-budget`, no timeout. Read the script if in doubt; it is 25
  lines. So `shot.sh <story iframe url> out.png 760 1400` on a cold story
  returns a PNG of the page's background colour and nothing else, which reads
  exactly like a screen that renders blank. **For any Storybook story, skip
  shot.sh and go straight to playwright with a wait:**

      npx -y playwright screenshot --channel=chrome --full-page \
        --viewport-size=800,1200 --wait-for-timeout=6000 \
        "http://localhost:$PORT/iframe.html?viewMode=story&id=<id>" out.png

  (`--full-page` is still pointless *inside* the story iframe, see below; it is
  harmless on the outer shot and does help a tall back-office screen that
  renders into the page rather than the iframe's scroll container.) shot.sh
  stays the right tool for a dev-server or preview-server page, which is
  server-rendered and complete at `load`.
  **`--full-page` does NOT work inside Storybook** (hit 2026-09-09 on a long
  guide screen): the story is rendered in the iframe's own scroll container, so
  a mobile shot comes back exactly viewport-sized (390×844) and silently cuts
  the rest of the page. To see a long story on a phone width, ask for a tall
  viewport instead and crop what you need:
  `npx playwright screenshot --channel=chrome --viewport-size=390,3400 <iframe url> out.png`,
  then `sips -c <h> <w> --cropOffset <top> 0 out.png --out crop.png`. A PNG
  whose pixelWidth equals the requested width still proves no horizontal
  overflow, tall viewport or not.
  **`run_in_background` DID hold Storybook up this time** (2026-09-09, with
  stdout redirected to a file): it served shots for the whole session and only
  reported a non-zero exit when pkill'ed at the end. The 2026-08-31 failure was
  not reproduced, but nohup + disown is still the safer default; whichever you
  use, prove it with `until curl -sf localhost:$PORT/index.json; do sleep 2;
  done` in a background task rather than trusting the task status.
  **What is definitely broken is COMBINING the two** (2026-09-10): passing
  `nohup npx storybook dev … & echo started` as the Bash tool's
  `run_in_background` command backgrounds a command that returns instantly, the
  task reports "completed, exit 0" within a second, and the storybook child
  dies with it: its log stops at "Starting…" and every curl returns `000`,
  which reads as "Storybook crashed on startup". In `run_in_background`, run
  the server as the FOREGROUND command of that task (`npx storybook dev
  --no-open`, no trailing `&`); keep the `&`/`disown` form for an ordinary
  blocking Bash call. Stop with `lsof -ti:$PORT | xargs kill` (`pkill -f
  "storybook dev -p"` no longer matches anything, the script carries no `-p`). If the astro dev server is needed instead (port 4322): it's a
  persistent daemon — "already running" may be a stale one from another session
  serving old code; `pnpm --filter @stottemedlem/backoffice exec astro dev stop`
  then restart, and stop it the same way when done. The daemon takes its port
  from the app's `dev` script (marketing 4321, backoffice 4322): a `--port`
  appended to `pnpm dev` is ignored, so read the port from the "Dev server
  running at" line, and `npx astro dev stop` from the app dir stops it. Every
  playwright full-page shot of a dev-server page carries the Astro dev toolbar as
  a dark pill near the bottom of the viewport; it is not the page, and a built
  `astro preview` has none. A stale daemon can also
  belong to a DIFFERENT worktree: `astro dev stop` then says "No dev server is
  running" while 4322 still answers with the other worktree's code — just start
  yours and read the port it actually got. In a fresh worktree the daemon dies
  with only "Dev server process exited before becoming ready" — the real error
  (e.g. `Failed to resolve entry for package "@stottemedlem/core"` … then
  `/log`, one unbuilt workspace dep at a time) is in `devlog.sh tail`; fix all
  at once with `pnpm turbo build --filter='@stottemedlem/backoffice^...'`
  (hit 2026-08-28). The dark pill at the bottom
  of astro-dev screenshots is Astro's dev toolbar, not the page. **For shots a
  person will look at (a before/after page for the user), turn it off first**
  (2026-09-21): `cd apps/backoffice && npx astro preferences disable devToolbar`
  writes `devToolbar.enabled=false` into the app's gitignored
  `.astro/settings.json`, so it is per worktree and never a commit; restart
  the daemon (`devlog.sh stop` + `start`) for it to take. At phone width the
  pill lands in the middle of the page, over the copy, not at the bottom.
- **A component that pulls its content from a server endpoint cannot be
  reviewed in Storybook** — Storybook serves no app routes, so an
  `<img src="/medlemsbevis/…/kort.svg">` (MemberCardFigure) or
  `<img src="/bli-medlem/…/qr">` renders a broken-image icon and proves nothing. When
  the content underneath is a PURE function, add a story-only wrapper that
  calls it and inlines the result: `MemberCardStory.astro` +
  `MemberCard.stories.ts` (`Backoffice/Medlemsbevis`) is the worked example —
  same function, same output, no server. Two things to carry over: the wrapper
  belongs beside the component with a "nothing in the app imports it" comment
  (the `StoryScreen.astro` precedent), and **a browser-drawn SVG is not
  pixel-identical to a resvg-rasterized one** (variable font weights apply in
  the browser, not in resvg — see qr-codes.md), so judge layout in Storybook
  and weight against the real PNG.
  The ORGANIZATION's QR card (`qrCardSvg`) got the same treatment on
  2026-09-10, in the simplest form there is: no wrapper component, just a
  fixture in `storyFixtures.ts` that calls `qrCardSvg` and encodes it as a
  `data:image/svg+xml` URI. Since 2026-12-02 that fixture is
  `materialPreviews(theme)`, passed as `MaterialsScreen`'s `previews`, and
  the story showing real pictures is `backoffice-materiell--default` (the
  card left the front page). Reach for a data URI whenever the component just needs an `<img>`
  to point at something; reach for a wrapper component (MemberCardStory) when
  the story needs the drawing INSIDE the page's own markup.
- **Reviewing the org back office**: every screen has a story that renders
  inside the real tab chrome (`StoryScreen` wraps `OrgScreen`), and every
  in-app link is rewritten to the story behind it
  (`apps/backoffice/src/components/storyFixtures.ts` holds the path→story-id
  map). So the whole tabbed back office is **clickable in Storybook** — start at
  `iframe.html?viewMode=story&id=backoffice-oversikt--default` and click through
  tabs, edit buttons and back links; no dev server, login or D1 needed. Add a
  route to that map whenever a screen gains a new link, or it goes dead (`#`).
- **Inspecting a story's DOM (not just its pixels)** — e.g. proving a link
  points where you think: Storybook renders client-side, so `curl` returns the
  empty shell. Use Chrome's DOM dump with a LONG budget (a short one returns the
  shell and looks like a bug):
  `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new
  --disable-gpu --virtual-time-budget=20000 --dump-dom "<iframe url>" | grep -o
  'href="[^"]*"'`. (Story ids come from `index.json` — see the listing command
  above; keep new story titles/exports ASCII.) Note `playwright` is NOT an installed
  package — `import { chromium } from "playwright"` fails; only the `npx
  playwright screenshot` CLI path works.
- **PUBLIC backoffice pages** (`/bli-medlem/<slug>`, `/bli-medlem/<slug>/vilkar`, `/api/qr/*`)
  need no login and no `.dev.vars` — screenshoot them against `astro dev`
  directly. **`/api/qr/*` reads D1 too since 2026-09-10** (the name on the card
  comes from the org row, and an unknown slug 404s), so it needs the same seed
  as the join page; it used to answer for any well-formed slug. Pages that read
  D1 need the local DB prepared first (from
  `apps/backoffice`, shares `.wrangler/state` with astro dev):
  `pnpm exec wrangler d1 migrations apply DB --local`. **Use
  `bash .claude/skills/verify-public-routes/seed.sh [slug]` to seed** — it
  writes the org AND its `membership_tiers` rows. Seeding by hand from an
  `organizations` INSERT alone gives a *zero-tier degraded* page (since
  2026-08-19 `organizations.annual_fee_nok` is LEGACY/unused and the offer
  comes from `membership_tiers`), so the screenshot silently shows the wrong
  baseline — this doc's old hand-rolled seed had exactly that bug.
  Gotcha if you do seed by hand anyway: `workos_org_id` is NOT NULL UNIQUE, and
  omitting it makes the INSERT fail with no visible error in the tail'd output
  — append a `; SELECT ...` to the same --command to prove the row landed.
  Astro dev may come up on a DIFFERENT port than 4322 (another worktree's
  daemon holds it; vite logs "Port 4322 is in use, trying another one") — read
  the port from the start/logs output before shooting.
  Local R2 shares the same `.wrangler/state`. **Seed org logo + banner with
  `bash .claude/skills/verify-public-routes/seed-images.sh [slug]`** (generates
  fixture PNGs, uploads, sets the hashed keys — the whole recipe below,
  scripted). By hand:
  `pnpm exec wrangler r2 object put "stottemedlem-media/<key>" --file <img>
  --content-type image/jpeg --local` where `<key>` matches the row's
  `logo_key`/`banner_key` (format `org/<id>/<kind>-<sha256-first-16-hex>.<ext>`
  — compute with `shasum -a 256 <img> | cut -c1-16`; verified end-to-end
  2026-08-12). Seed only FICTITIOUS org names/orgnr — screenshots must never
  show real org data. Exercising the auth-gated settings POST (uploads) end-to-
  end still needs real WorkOS keys in `.dev.vars` — rendering-only checks go
  via Storybook as above. For an auth-gated page's CLIENT-SIDE `<script>`
  (e.g. the banner focal-point picker in `OrgImageFields.astro`), a workable
  fallback is a scratchpad HTML harness: copy the component's markup + CSS +
  script (TS generics stripped) into one file with a local test image, shoot
  it via `file://` — validates geometry/fade visually, but it's a COPY, so
  re-copy after editing the component (verified 2026-08-12).
  Prefer rendering the REAL component on a scratch route: see `drive-page`
  (2026-11-05), which also has the tokens and charset that page needs.
  The kvittering page's confirmed-payment states (member card + receipt on
  `/bli-medlem/<slug>/kvittering`) are unreachable this way even though the
  page is public: they need `getVippsForOrg` to return a client (real Vipps
  keys via WorkOS) AND a synced agreement, else `status` stays "unknown".
  The receipt slip has a story — `backoffice-kvittering--default` (+
  `--without-name`, `--long-values`), rendering the page's receipt block via
  the story-only `ReceiptPaperStory.astro` wrapper (keep it in step with the
  page). For the full page with a real agreement, use the vipps-test-rig.
- **Fresh-worktree wrangler ordering:** run `pnpm install` BEFORE any
  `npx wrangler … --local`. In a worktree without node_modules, npx fetches
  the LATEST wrangler, whose workerd writes a `.wrangler/state` schema the
  workspace-pinned wrangler then can't open (fatal
  `table _cf_ALARM has 3 columns but 2 values` on every later local command).
  Fix: `rm -rf apps/backoffice/.wrangler` and redo migrations/seeding with the
  workspace wrangler (hit 2026-08-12).
- **Storybook serves Astro component `<script>` blocks UNTRANSPILED** (found
  2026-08-28 validating the member-list search): a TS generic like
  `querySelectorAll<HTMLElement>(...)` reaches the browser verbatim, where it
  parses as COMPARISON OPERATORS (`qsa < HTMLElement > ("...")` → `false`) —
  no syntax error, the line just yields garbage silently, while generic-free
  lines in the same handler work. The real app (astro dev/build) transpiles
  correctly, so the breakage is Storybook-only — but Storybook is the
  validation loop, so **write component `<script>`s in plain JS with
  `instanceof` narrowing** (`if (!(el instanceof HTMLElement)) continue;`)
  instead of TS generics; `astro check` is equally happy. Related timing rule:
  the script module runs BEFORE the story's DOM mounts, so top-level
  `querySelector` wiring finds nothing in Storybook — use event DELEGATION on
  `document` (works in both worlds). And Vite can serve a STALE script after
  an edit even to a fresh browser — `curl` the script URL (listed in
  `document.scripts`) to confirm the served version before debugging it;
  restart Storybook if stale. To drive interactions (type, click, then assert
  DOM state) use the puppeteer-core recipe below against the story iframe.
- **`<noscript>` styles APPLY inside Storybook stories** (same session): story
  markup is inserted client-side, so a `<style is:inline>` inside `<noscript>`
  becomes live CSS and (e.g.) hides the element it was meant to hide only for
  no-JS visitors — the element measures 0×0 while computed `display` still
  reads normal (the parent is what collapsed). Don't use noscript-hide
  patterns in screens that must be reviewable in Storybook.
- **Storybook compiles Astro `<style>` blocks UNSCOPED** (community
  `@storybook-astro`, seen 2026-08-25): the markup keeps its `data-astro-cid`
  attributes but the injected CSS has plain selectors, so one component's
  element rules leak onto every story — TextField's `input { width: 100%;
  display: block }` and `label { font-weight: 600 }` turned another screen's
  radio into a full-width block and bolded its labels. The real app (astro
  dev/build) scopes correctly, so the breakage is Storybook-only — but
  Storybook is the visual loop for auth-gated screens, so it still blocks
  sign-off. Fix by styling form elements explicitly by class in the screen
  (width/height/font on the input, font-weight/size on the label); see
  `.audience-choice input` in `ComposeMessageScreen.astro`. Corollary: don't
  *rely* on another component's leaked styles looking right in a story.
  **The leak also runs the other way, into the PRIMITIVES' class names**
  (hit 2026-09-23): `Text` renders `<p class="text body">` (its default
  variant is `body`; others are `lead`, `muted`, `small`), so a screen's own
  `.body { display: grid }` turned every `<Text>` in the story into a grid
  and broke a sentence at each inline link. Never name a screen class after a
  primitive's (`text`, `body`, `lead`, `muted`, `small`, `stack`, `card`,
  `alert`, `heading`): prefix it with the component's own noun
  (`.step-body`, `.step-title`), as `SetupGuide.astro` does.
- **Debugging a story that only looks wrong:** the quickest route is
  `drive-page`'s `eval=` (it already resolves playwright; a scratch script in
  `packages/ui` cannot): `node .claude/skills/drive-page/drive.mjs "<story
  iframe url>" "wait=.your-class" "eval=(()=>{const r=[];for(let
  e=document.querySelector('.your-class a');e&&e!==document.body;e=e.parentElement)
  r.push(e.tagName+'.'+e.className+' '+getComputedStyle(e).display);return r})()"`
  walks up from an element printing each ancestor's classes and display.
  Without the `wait=` the story has not rendered and `eval` prints `[]`.
  The older route: `chrome --dump-dom` races the
  async story render (returns the skeleton even with `--virtual-time-budget`).
  `npm i puppeteer-core` in the scratchpad and drive the installed Chrome
  (`executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google
  Chrome"`), `waitForSelector` on your class, then read `getBoundingClientRect`
  + `getComputedStyle` — that is how the leaked `input{width:100%}` above was
  found in minutes after screenshots alone went in circles. Also: HMR can
  serve stale component CSS to shot.sh's fresh Chrome profile inconsistently —
  measure computed styles before trusting a weird screenshot after an edit.
- **Dark full-page "An error occurred" overlay in an astro-dev screenshot may
  not be about the URL you shot.** Vite broadcasts any SSR error to every
  connected page over the HMR websocket as a full-screen overlay — e.g. a
  browser's automatic `/favicon.ico` request 500ing paints the overlay onto a
  page that itself returned 200 (curl the URL to see the real response). Check
  `astro dev logs` for which request actually threw before debugging the page
  (the `dev-logs` skill wraps this: `bash .claude/skills/dev-logs/devlog.sh
  tail|grep` — and its `start` makes a foreground server's logs readable).

## Screenshots in a PR

A PR with a visible change (the card, a page, an email) carries a
`## Screenshots` section. Upload the PNGs with

    bash .claude/skills/preview-screenshot/pr-shots.sh <branch> <file.png>...

It commits them to the `pr-screenshots` branch (never merged, so PNGs stay
out of `main`; created 2026-11-02 for PR 154) without touching your checkout,
and prints the `![...](...?raw=true)` lines to paste into the PR body. Same
basename again replaces the old file. For a card change, a before/after
sheet from the render-card skill's "Before and after" recipe is the one
picture that shows it.
