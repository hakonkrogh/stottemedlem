---
name: dev-logs
description: Read the backend's stdout locally — console.log/error, request lines ([200] /path 4ms), and SSR stack traces from the astro dev server — via a background daemon whose output lands in a greppable log file. Use whenever debugging server-side behaviour needs the dev server's output (instead of asking the user to paste terminal output).
---
# Dev-server logs

`bash .claude/skills/dev-logs/devlog.sh <cmd>`

| cmd | does |
|-----|------|
| `start [app]` | start a log-capturing dev server (backoffice default, port 4322; `marketing` = 4321). Runs local D1 migrations first for backoffice, mirroring `pnpm dev`. **Idempotent**, and if a *foreground* dev server is running it restarts it in background mode so logs become readable. |
| `tail [N] [app]` | last N log lines (default 50), unwrapped to plain text |
| `grep <pattern> [app]` | case-insensitive grep over the whole log, unwrapped |
| `status` / `stop [app]` | daemon status / stop it |
| `path [app]` | print the raw log file path |
| `port [app]` | the port the server is ACTUALLY on |

## Never hardcode the port (added 2026-09-10)

4322/4321 is what `start` **asks** for. When that port is taken, astro moves to
the next free one and says so only in its own start line, so a URL you built
from the number you expected drives **another worktree's dev server**: it
answers 200, serves its own code against its own D1, and every assertion you
make measures the wrong thing. This bit in a session where 4322 was held and
the real server came up on 4323.

`start` now prints `<app> dev server: http://localhost:<actual>` (and says so
loudly when it had to move), and `devlog.sh port [app]` reads the real one back
from `.astro/dev.json` for scripting:

    PORT=$(bash .claude/skills/dev-logs/devlog.sh port)
    curl -s "http://localhost:$PORT/bli-medlem/<slug>/qr"

The worked examples in `verify-public-routes` and elsewhere write `4322`
literally. Treat that as "the backoffice dev server", not as a number.

## The dev server refuses cross-origin images (hit 2026-12-02)

Testing paste-in code (an `<img>` on "another website" pointing at
`/bli-medlem/<slug>/qr?...`) from a `file://` page or another localhost port
shows broken images. The log says `Blocked cross-origin request ...
Cross-origin subresource requests are not allowed on the dev server`: Vite's
own guard, not ours, and production has no such rule. Serve the test page and
the image address from ONE origin: a tiny proxy that serves the page and
forwards `/bli-medlem/*` to the dev server (a 15-line `http.server` subclass),
with the snippet's URLs made relative.

## The facts that make this work (verified 2026-08-18, astro 7.0.3)

- A **foreground** `pnpm dev` / `astro dev` writes stdout only to its terminal —
  agents cannot read it, and `astro dev logs` errors with "was not started with
  `astro dev --background`". `.astro/dev.log` stays stale (its mtime gives this
  away).
- `astro dev --port <p> --background` daemonizes and writes **everything** to
  `apps/<app>/.astro/dev.log`: astro/vite lines, request lines
  (`[200] /bli-medlem/x 4ms`), and `console.log`/`console.error` from SSR code
  **including full stack traces and inspected objects**. Verified end-to-end by
  triggering `callback.ts`'s `console.error` with a bogus OAuth code.
- The log is **truncated on each background start** — grep counts are per-run,
  and after a restart old evidence is gone (copy anything you need first).
- Log lines are JSON, and the SSR runtime's lines are double-wrapped
  (`{"message":"stdout: {…inner json…}"}`); `devlog.sh` unwraps both layers.
  For ad-hoc tools, use the raw file from `devlog.sh path`.
- `astro dev logs --follow` exists but blocks — don't use it from an agent;
  `tail` + re-run instead. (`--follow` in a *user's* terminal is the way for a
  human to watch the same shared server live.)
- `.astro/dev.json` records `pid` and `background`; `astro dev status`/`stop`
  work on foreground servers too (that's how `start` converts one).
- **Every page 500s with "The file does not exist at …/.vite/deps_ssr/… which
  is in the optimize deps directory"** (hit 2026-09-08): a `turbo build` of
  the same app ran while the dev server was up and rewrote Vite's dep cache.
  `stop` + `start`; not a code problem.
- **`start` says "Dev server process exited before becoming ready"** (hit
  2026-09-02 in a fresh worktree): astro hides the cause; `devlog.sh` now
  prints the log's last error lines. The usual one is `Failed to resolve entry
  for package "@stottemedlem/core"` = the workspace packages have no `dist`
  yet. Fix from the repo root: `pnpm exec turbo run build --filter='./packages/*'`
  (seconds), then `start` again.
- **A function you just added to a package is "not a function" (500)** (hit
  2026-10-14, `listSlugsOf… is not a function` from `@stottemedlem/db`): the
  apps import each package's built `dist`, which `start` does not rebuild. Run
  the same turbo build for that package, then `stop` + `start`.
- **Don't start the server with a bare `astro dev`** (hit 2026-08-31): without
  `--port` the backoffice daemonizes on 4321 — marketing's port, not 4322 — and
  the CLI exits 0 while the daemon keeps running, so a "completed" command +
  `curl: 000` on 4322 looks like a broken server. Always go through
  `devlog.sh start` (right port, migrations, readable logs); recover with
  `pnpm --filter @stottemedlem/backoffice exec astro dev stop`.

## Typical loop

```
bash .claude/skills/dev-logs/devlog.sh start
curl -s localhost:4322/some/page        # or drive the browser / run the flow
bash .claude/skills/dev-logs/devlog.sh tail 30
bash .claude/skills/dev-logs/devlog.sh grep "vipps"
```

Related: `preview-screenshot` (visual loop; its "dark error overlay" gotcha says
to check these logs for the request that actually threw).

## A 500 on every SSR route right after you changed config — restart, don't debug

Symptom (hit 2026-08-31): every page and endpoint answers **500**, and the log
says `Re-optimizing dependencies because vite config has changed` followed by
`The file does not exist at .../node_modules/.vite/deps_ssr/<chunk>.js?v=…
which is in the optimize deps directory`. The running server is holding
pre-bundled dependency chunks that its own re-optimization has just replaced.

It is not your code. Anything that rewrites config under the app — notably
`wrangler types` (which `pnpm typecheck` runs) or adding/removing `.dev.vars`
— can trigger it mid-session, so a route that worked five minutes ago starts
failing with no edit to blame.

    bash .claude/skills/dev-logs/devlog.sh stop && bash .claude/skills/dev-logs/devlog.sh start

Then re-run the request. If a 500 survives a restart, THEN it is worth reading.
