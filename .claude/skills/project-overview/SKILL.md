---
name: project-overview
description: Orientation for the stottemedlem repo — what it is, where things live, how to run/build/test, and the mandatory spec harness. Read at the start of any task in this project.
---
# stottemedlem — project overview

**Product:** støttemedlem ("supporting member") — a B2C SaaS that lets small
organizations (marching bands, choirs, community groups) collect an annual
supporting-member fee and curate their list of supporting members. Nothing more.

A pnpm + Turborepo TypeScript (ESM) monorepo. **Spec-driven:** product intent
lives in `specs/`, kept in sync with code by a mandatory `Stop`-hook harness.

**One example organization: `Bakvendtland Skolekorps`** (slug
`bakvendtland-skolekorps`, contact `post@bakvendtland.example`). Every fixture,
story, seed, spec and doc names it, never a second invented org and never a
real one; only the noun after `Bakvendtland` varies, where a fixture exercises
text fitting. Member and person addresses (`kari@eksempel.example`) are people
and out of scope. Enforced over added lines by the `writing-rules` skill, which
also documents the variants and why the rule exists.

## Where things live
- `apps/marketing/` — Astro static landing page → Cloudflare Worker (assets only).
  Search and sharing (added 2026-10-13): `public/robots.txt`; `public/sitemap.xml`
  is a sitemap INDEX naming `sitemap-forside.xml` (static) and
  `/bli-medlem/sitemap.xml`, which the BACKOFFICE serves from D1 (orgs with a
  numbered member only; rides the existing `/bli-medlem/*` apex route; a slug
  never holds a dot, so it cannot shadow an org). Also
  canonical + og/twitter tags in `index.astro`, and `src/pages/delingsbilde.png.ts`,
  a static endpoint that draws the 1200x630 og:image at BUILD time from the
  real cards through resvg-wasm in Node (font from `@stottemedlem/qr/fonts/Fraunces.ttf`,
  shared with the backoffice since that date). www → apex is a Cloudflare
  Redirect Rule in the dashboard (live 2026-10-14, 301, keeps path + query): an
  assets-only Worker cannot redirect by host. http → https is also set in the
  dashboard (same day), so every spelling ends on the https apex.
  Check: `curl -sIL http://www.xn--stttemedlem-hgb.no/`.
  Audience copy (title, meta description, hero intro, the og:image tagline in
  `delingsbilde.png.ts`) says "alle lag og foreninger", never a list of kinds
  (korps, kor...): Google's AI summary copied the list as the product's scope
  (rule in `specs/use-cases/sign-up-for-early-access.md`, 2026-10-15). See the
  built picture with no server: `pnpm --filter ./apps/marketing build`, then
  Read `apps/marketing/dist/delingsbilde.png`.
  Front page copy can drift from the specs: until 2026-10-15 it still sold
  messaging members, a retired feature. Check every claim you touch against
  the use-case status in `specs/INDEX.md`.
  Visual identity (decided 2026-07-07): masonry photo-collage backdrop
  (`src/components/HeroBackdrop.astro` + `src/assets/backdrop/`), localized top
  scrim + frosted-glass cards, headings in Fraunces (`@fontsource-variable/fraunces`,
  self-hosted) over system-sans body, warm cream palette with ONE moss green
  action colour (`#3d6b3f`; amber until 2026-09-04, red is the heart's alone:
  `specs/concepts/brand-palette.md`). **Where colours live, six places:**
  `packages/ui/src/styles/tokens.css` (every product surface), overridden to a
  WHITE ground for the public pages only in `apps/backoffice/src/layouts/
  PublicShell.astro` (`--sm-bg` in an `is:global` style, since 2026-09-21;
  the back office and the emails keep the cream, so a "the ground is cream"
  assumption is now wrong for the join page, min-side, receipt, terms and
  privacy pages), hard-coded in
  `apps/marketing/src/pages/index.astro` (reads no tokens), the `const`s at the
  top of `packages/qr/src/memberCard.ts` (member card) and `ACCENT` in
  `packages/qr/src/index.ts` (org QR card), and inline styles in
  `packages/email/src/*.ts`. A palette change touches all five. **The MEMBER
  card is the one surface with NO green** (2026-09-09): it is white, ink and
  the heart's red only, because a card presents the member and their
  organization and the product's colour was a third voice on it. The two green
  things it had, the rule under the band and the valid year, are ink now. The
  ORG QR card's `ACCENT` is still moss, and so is everything else.
  **A colour change is a SPEC change too, and the spec is easy to miss:**
  `specs/concepts/brand-palette.md` enumerates green's jobs SURFACE BY SURFACE
  ("the selected tier", "the small role label on the receipt", and until
  2026-09-09 "the valid year on the card"), so recolouring any one surface
  leaves that list stating something untrue, in a file the change does not
  otherwise touch. Read it before editing colours, and prove the removal by
  grepping the emitted SVG for the hex (see `render-card`). Gotcha: the hero
  wrapper sets `color:#fff` — slotted card content must re-set its own dark color.
  **Restyling the join page reaches the back office** (noted 2026-10-21): its
  two building blocks are shared. `OrgIdentityHeader` (packages/ui, banner +
  circle logo + name) also opens every back-office screen, the receipt and the
  member card's public page; `MembershipTierCard` (apps/backoffice/src/
  components) is also the back office's tier view. Scope a join-page-only look
  through a prop or a class set by the page, not by editing those components.
  **The join page's cards are `components/JoinTierOffer.astro` since 2026-11-07**
  (rule in `specs/concepts/join-page.md`): it wraps `MembershipTierCard`, fills
  its `fee` slot, and opens in place to show today's and the renewal's price
  before Vipps. The first button is a real submit that a click listener holds
  back, so with no script the press still reaches Vipps. The price itself is
  `MembershipTierPrice.astro`, so both surfaces share it. Prove any change with
  `drive-page`, including its note on freezing an animation.
  Token-name gotcha (hit 2026-09-08): `--sm-accent-ink` is WHITE, the text
  colour ON the green button, not an "ink of the accent" (that is
  `--sm-accent-deep`). Reading it as a dark green made Alert's info variant
  white-on-pale-green and unreadable. Every Alert variant now has a story
  (`primitives-alert--*`); shoot a primitive's stories after touching it.
- `apps/backoffice/` — Astro 7 SSR on ONE Cloudflare Worker (`src/worker.ts`:
  fetch + scheduled + queue stubs); D1/KV/Queue bindings in `wrangler.jsonc` are
  placeholders until first deploy. **WorkOS AuthKit login exists (step 3, done
  2026-07-08):** `src/middleware.ts` gates every route on a sealed-session cookie;
  `src/lib/workos.ts` + `src/pages/{login,callback,logout}.ts` + `orgs/` (selector,
  create) + `o/[slug]/` (the org's back office) implement the org rule (0 orgs →
  create, 1 → straight in, many → pick). **Route map — two parallel `[slug]`
  trees, easy to confuse:** `src/pages/o/[slug]/**` is the AUTHED admin back
  office (`medlemskap/[tierId].astro` = the one add/edit membership form where
  `ny` means create); `src/pages/bli-medlem/[slug]/**`
  is the PUBLIC surface (landing `index.astro`, `vilkar.astro`, `banner.ts`,
  `logo.ts`, `qr.ts`), plus the 301 left at `src/pages/api/qr/[slug].ts`. Admin edits call
  `purgeOrgPublicPages` so the public copy refreshes.
  **Back-office shape (2026-08-27, specs/concepts/back-office.md):** an org is
  FOUR tabbed pages — `index.astro` (Oversikt: public links + warnings),
  `innstillinger.astro`, `medlemmer/`, `medlemskap/` — each a real page, no
  client-side tab widget. Every org page is thin: it loads `requireOrgView()`
  (`lib/orgView.ts` — access check + tiers + Vipps keys + derived warnings, one
  Vault read) and renders
  `<Shell frame={false}><OrgScreen …><SomeScreen …/></OrgScreen></Shell>`.
  `OrgScreen` owns the chrome (org name as the page's ONE h1 — screens start at
  `level={2}` — account links, and tabs with warning-count badges from
  `lib/orgNav.ts` + `lib/orgWarnings.ts`). Vipps keys sit under the
  Innstillinger tab.
  **The chrome opens with the PUBLIC identity header since 2026-09-23**
  (branch unify-back-office-header, spec rules in `concepts/back-office.md`,
  `concepts/organization.md` and `join-page.md`'s "one thing shown in every
  place" list): `OrgScreen` renders `@stottemedlem/ui`'s `OrgIdentityHeader`
  (banner backdrop, circled logo, name) with `as="h1"` and `href={orgPath}`,
  and a "Se den offentlige siden" link right under it, before the tabs. This
  REPLACED the small logo-before-the-name row (2026-09-10 to 2026-09-23) AND
  the settings screen's "Slik vises dere på den offentlige siden" preview,
  which is gone. Every one of the NINE pages rendering `<OrgScreen>` passes
  `identity={orgIdentity(org)}` and `publicUrl={shareableJoinUrl(org.slug)}`
  (there is no `orgName`/`logoUrl` prop any more). Add both to any new one.
  The identity is PASSED, not looked up inside the chrome, on purpose:
  `innstillinger.astro` reassigns its own `org` after an upload, so
  `view.org` there is one save behind.
  **The public LINKS moved to Innstillinger the same day**: "Offentlige
  lenker" (join page + salgsvilkår, readable form) is a section of
  `OrgSettingsScreen` (props `joinUrl` + `termsUrl`), and the front page is
  Nøkkeltall + warnings + the QR card, nothing else.
  **Administrators sit there too, since 2026-09-10** (branch
  workos-user-invites, spec `specs/use-cases/manage-administrators.md` NEW;
  it retired that use case's line in `access-the-back-office.md`'s Out of
  scope): `/o/[slug]/administratorer` lists everyone WorkOS says may act for
  the org plus the invitations still pending, invites a new one by email,
  withdraws an invitation, and REMOVES an administrator (asked 2026-09-10, same
  branch, after the first cut left removal out).
  There is NO local copy of who administers an organization and there must not
  be one: `lib/administrators.ts` reads WorkOS on every visit, and every
  decision a screen shows comes from a pure function in `@stottemedlem/core`,
  unit-tested there because the page cannot be signed into locally:
  `administratorInviteRefusal` (already has access / already invited / not an
  address) and `administratorRemovalRefusal`.
  **The last administrator can never be removed** (`specs/concepts/administrator.md`):
  an org with nobody who may act for it keeps charging members while no human
  can change, refund or stop anything, and **WorkOS enforces none of this** --
  `deleteOrganizationMembership` will happily empty an organization, so the
  guard is ours alone. A PENDING INVITATION DOES NOT COUNT as an administrator,
  the screen says why instead of just hiding the button, and removing yourself
  is allowed (it 303s to `/orgs`, which re-routes you by what you have left).
  Three traps, all handled: `revokeInvitation` AND
  `deleteOrganizationMembership` take no organization id, so a posted id is
  checked against THIS org's own loaded list first; and "demote" was considered
  and REJECTED (2026-09-10) because the product has one level of access and
  every screen is admin-only, so there is nothing to demote anyone to. The
  SDK surface it uses is written up in `stack-docs`.
  **Editable surfaces present first** (specs/concepts/presenting-and-editing.md):
  a screen shows stored values via `@stottemedlem/ui/components/InfoList.astro`
  plus an "Endre" action opening `?rediger=1`; a save closes the form, a
  rejected save keeps it open. Follow that for any new editable screen.
  **A SECOND form on such a page must `return` before the profile handler
  runs** (bit 2026-08-31 adding the databehandleravtale accept button to
  `innstillinger.astro`): that handler reads EVERY profile field straight off
  the `FormData`, so a one-field POST falling through blanks orgnr/contact/name
  on the public page. Branch on a marker field at the very top of the POST
  block and answer with a 303 back to the page — never let it fall through.
  **Adding a column to `organizations`/`supporting_members` breaks two fixture
  files and any `orgWarnings` caller**: `components/storyFixtures.ts` (the
  `ORG` literal + each `orgWarnings({...})` input) and
  `components/memberFixtures.ts`. Typecheck names them, but expect the cycle.
  **Organizations sign themselves up since 2026-09-23** (branch
  self-serve-org-creation, spec `specs/use-cases/sign-up-for-early-access.md`,
  which REPLACED `ask-for-early-access.md`): the marketing page's CTA is
  "Opprett organisasjon" → `SIGN_UP_URL` in `@stottemedlem/core`
  (`BACKOFFICE_ORIGIN` + `SIGN_UP_PATH` = `/registrer`, a public route that
  calls AuthKit with `screenHint: "sign-up"`, or sends a signed-in person to
  `/orgs/new`). The mailto "Be om tidlig tilgang" is gone. The create form
  has a SECOND required tick, `godtarTidligTilgang` (free while testing, real
  payments), checked server-side like the DPA tick and NOT stored. A new org
  logs `info` "an organization signed up" (area `organizations`), which is
  how the operator learns of it. `OrgScreen`'s account row says "Tidlig
  tilgang · Spør oss" on every screen. Until an org can take payments
  (`readyForMembers` in `lib/orgWarnings.ts`: no profile/no-tiers/no-vipps-keys
  warning), Oversikt shows `SetupGuide.astro` built by `setupSteps(warnings)`
  INSTEAD of `OrgWarnings`; the steps are derived from the warnings, so a new
  warning id needs a step there too. Once ready with nobody ever joined, a
  success line points at the join page (`joinUrl` prop). Stories:
  `backoffice-oversikt--just-signed-up`, `--needs-setup`,
  `backoffice-opprett-organisasjon--early-access-not-confirmed`. Production
  WorkOS must have sign-up enabled for `/registrer` to open that screen.
  **The front page IS the org's FIGURES since 2026-09-10** (branch
  membership-overview-stats, spec `specs/concepts/organization-figures.md` NEW;
  it rewrote back-office.md's old "the members are not a section here" rule AND
  removed the membership cards from that page, so the front page became
  Nøkkeltall + Offentlige lenker + warnings; the links moved to Innstillinger
  on 2026-09-23, see the chrome note above):
  `organizationStats(db, orgId, {key, start, end})` in `@stottemedlem/db` is two
  queries (every `memberships` row for the org, plus EVERY agreement joined to
  its tier) reduced by the pure, unit-tested `summarizeOrganization`. It is
  loaded by `orgView` on EVERY org page as `view.stats`, because the member tab
  wears `stats.activeMembers` from all of them, so the front page and the badge
  cannot disagree. `countActiveMembers` is GONE (it was the second definition).
  Six figures, two rows of three: årlig støtte (ARR), aktive, betalt, nye,
  sluttet, utløpte. Rules that are easy to get wrong when extending this:
  (1) ARR counts the newest running agreement PER MEMBER (a supporter can hold
  two at once, see the rejoin note above) priced at the TIER's fee today, not
  `membership_agreements.annual_fee_nok`; (2) "sluttet i perioden" is
  `stopped_at`'s DATE inside `periods.fullPeriod(key)` (hence the bounds
  argument, not a period key) MINUS anyone with a running agreement, so a
  rejoin is not a departure; (3) a new org shows the same six figures, all zero
  (asked for explicitly 2026-09-10, replacing a first cut that hid the section
  until the first payment). Stories:
  `backoffice-oversikt--nobody-has-joined-yet` (set up, no supporters) and
  `--needs-setup` (the same zeroes under a wall of warnings). Adding a figure
  means updating `ORG_STATS` AND `NO_STATS` in `storyFixtures.ts`.
  **Back-office screens cannot be driven locally** — the seeded org belongs to
  no WorkOS organization, so no login reaches them (see `verify-public-routes`).
  For gated logic, put the DECISION in a pure predicate in `packages/db` and
  unit-test it there (`packages/db/src/index.test.ts` is a plain vitest suite of
  pure functions, no D1 harness); `hasAcceptedDpa` is the worked example.
  Screen markup lives in `src/components/*Screen.astro` with a `.stories.ts`
  beside it — pages hold only data + POST handling, so every screen is
  reviewable in Storybook (see `preview-screenshot`'s click-through note).
  `StoryScreen.astro` post-processes the rendered screen: every `href="/…"`
  becomes the story that shows where it leads (`storyHref`), and every
  `src="/…"` for the org's logo/banner becomes the drawn fixture image
  (`storyImageSrc`, 2026-09-04) — so a screen that shows the organization's
  imagery needs no story-only props; give it `ORG_WITH_IMAGES` from
  `storyFixtures.ts` and the pictures appear.
  **That rewriting reaches the SLOT only, never the chrome** (2026-09-10): it
  runs over `Astro.slots.render("default")`, so the pictures `OrgScreen` itself
  draws (the identity header's logo and banner) are untouched by it and
  `ORG_WITH_IMAGES` does nothing for them. They need a real prop on
  `StoryScreen`: `identity`, an `OrgIdentity` built by `storyIdentity(org)` in
  `storyFixtures.ts` the way `orgIdentity` builds one, off the drawn fixtures.
  Its default is ON (`ORG_IDENTITY` = `storyIdentity(ORG_WITH_IMAGES)`, logo
  AND banner), so ALL NINE screen stories wear the set-up organization's
  header. A story about an org WITHOUT imagery passes
  `identity: storyIdentity(ORG)` (Oversikt's `--needs-setup`), and
  `OrgSettingsScreen.stories.ts` derives it from the org it renders, which is
  where the chrome's four shapes (name alone, logo only, banner only, both +
  focal point) are reviewed. Copy that derivation for any future story whose
  org differs from the fixture.
  **A screen UNDER a tab (a member, a tier form, the Vipps keys, a message)
  wraps its content in `components/Subpage.astro`** (`backHref` + `backLabel`)
  instead of a `<Stack gap="lg">` root: that renders `@stottemedlem/ui`'s
  `BackLink` above AND below the content, which the spec requires of every
  subpage — don't hand-roll a bottom-only `CardFooter` link.
  Backoffice logging goes
  through `logger("<area>")` from `src/lib/log`
  (specs/concepts/operational-alerting.md): stable message, ids/counts in
  context — that's what reaches the operator via Sentry.
  **The LEVEL is the alerting decision, not a mood.** `sentrySink`'s default
  `minLevel` is `warn` (packages/log/src/sentry.ts), so `warn`/`error` become
  Sentry ISSUES — an alarm asking a person to act — while `info`/`debug` only
  ride along as breadcrumbs on the next issue. So: a situation the product
  RESOLVES BY ITSELF is `log.info`; only the resolution failing is `warn`+.
  (2026-09-01: the redundant-payment refund in `lib/membership.ts` logged at
  `warn` and raised BACKOFFICE-SERVER-6 on staging for a supporter who
  cancelled and re-joined — the refund working exactly as specified. Now
  `info`; the "could not give back" catch stays `error`.)
  **Good news is `info` and reaches NO ONE, with one exception.** Local dev
  has no SENTRY_DSN, so nothing local reaches anyone at all. The exception
  (2026-09-23): a new org signing up mails the operator from
  `lib/signupNotice.ts`, gated on the PRODUCTION-ONLY secret
  SIGNUP_NOTICE_EMAIL (plus RESEND_API_KEY; set 2026-09-23 to
  dev@xn--stttemedlem-hgb.no). No address = no mail, so staging
  and local are silent by construction. A user expecting a ping for any
  OTHER event wants a new feature plus a spec change, not a bug fix.
  **Alerting coverage (gap analysis 2026-09-15).** Every alert used to fire
  from INSIDE `scheduled()`, so the only covered shape was "a job ran and
  reported failures". Two of the silent shapes are now covered; the rest are
  still open, and are PROPOSALS the user has not decided on.
  **BUILT 2026-09-15, REBUILT ON A NEW VENDOR 2026-09-16: (1) the nightly job
  never ran.** No self-check can catch this, because the code that would notice
  is the code that did not run, so the expectation is held outside the product.
  `runScheduledJobsWatched` in worker.ts now beats to a **Better Stack
  heartbeat** when a run finishes: `GET <address>` on a good night, `POST
  <address>/fail` with an identifiers-only body when the job throws. One
  address per job per deployed environment, read from the `HEARTBEAT_URL_
  RENEWALS` / `HEARTBEAT_URL_RECONCILE` secrets, because the two environments
  run deliberately different clocks and one clock must never be used to read
  the other's silence. No address (local dev, or a deployed environment nobody
  set up) logs a warn and runs unwatched. Every beat is wrapped so a dead
  vendor can never take down the run.
  The first build used Sentry Crons check-ins, and that is the lesson worth
  keeping: **Sentry free includes exactly ONE cron monitor**, so of the four
  slugs it shipped only the first to check in ever became a monitor and the
  other three were refused in silence. Better Stack free allows 10
  monitors/heartbeats. Cost of the move: there is no `/start` signal, so run
  duration is not measured, and the schedule now lives with the vendor rather
  than being upserted from the cron string, so it must be kept in step with
  wrangler.jsonc by hand. See stack-docs, "The nightly runs' watchdog".
  **BUILT 2026-09-15 (2) reconciliation rotation lag.** `AGREEMENTS_PER_RUN =
  250` per org per run, once nightly: 1,000 active agreements in one org = 4
  days to come round, 2,500 = 10 days, and nothing said so. `reconcileOrganization`
  now measures the rotation AFTER its sweep (`reconciliationRotation` in
  packages/db) and worker.ts raises two warns: "an organization no longer fits
  in one reconciliation run" (active > 250, which doubles as the D1
  QUERIES-PER-INVOCATION proxy, see stack-docs) and "agreements are waiting too
  long to be read back" (`longestWaitDays` > 3). The second also catches an
  agreement that fails EVERY night, because a failed check is deliberately not
  recorded as a check, so its wait keeps growing. The predicates are pure and
  unit-tested in packages/db; a never-reconciled agreement counts in
  `neverReconciled` rather than faking an infinite wait.
  **Still open, PROPOSED only:**
  (3) **a capture still owed a receipt after several runs.** A FAILING send
  already alerts; a capture never picked up (member anonymized, no email) stays
  owed forever, silently. Receipt obligation here is legal.
  (4) **money taken, period not granted**: a CHARGED charge for period N with no
  memberships row for that member+year, surviving a sweep.
  (5) **charges stuck non-terminal** (PENDING/DUE/RESERVED well past `due`).
  Only transitions get reported, so a charge going nowhere is invisible.
  (6) **D1 size**, low urgency (213 kB vs a 10 GB hard ceiling) and it needs a
  D1-read API token we do not have.
  Set in Sentry rather than in code: **quota-exhaustion email**. On the free plan
  a blown quota stops alerts arriving, and that silence looks like health.
  Triage loop, no dashboard needed: paste the issue's dashboard URL straight
  into the Sentry MCP's `get_sentry_resource` (it returns message, tags, the
  `extra` context and the culprit URL), then `update_issue` with
  `status:"resolved"` and a `reason:` — the reason is posted as a comment on
  the issue's activity feed, which is where the "why this was noise" belongs. Since 2026-08-27
  BOTH deployed envs report to the ONE Sentry project (org `stottemedlem`,
  project `backoffice-server`, region de.sentry.io — the Sentry MCP's
  `find_dsns` can read the DSN, no need to ask the user), told apart by the
  `SENTRY_ENVIRONMENT` var stamped as the event environment; operator email
  alerts stay production-scoped, local dev never has the DSN. To prove
  wiring without waiting for a real error: POST a 3-line event envelope to
  `https://<host>/api/<projectId>/envelope/?sentry_key=<key>` with
  `environment` set, then search `environment:staging` via the MCP and
  resolve the test issue (done 2026-08-27, BACKOFFICE-SERVER-5). Do NOT
  copy the bare `console.error` style still in older lib files (renewals.ts) —
  console lines die in the Workers log. Env/secrets come from `import { env } from
  "cloudflare:workers"` (NOT `Astro.locals.runtime.env` — removed in Astro v6+);
  per-env WorkOS config (`WORKOS_*`) is in `wrangler.jsonc` vars/secrets + `.dev.vars`
  locally. Real sign-in needs `.dev.vars` filled + AuthKit redirect URIs registered.
  `.dev.vars` is untracked, so a FRESH WORKTREE lacks it — auth-gated pages 302
  to /login there, and `pnpm typecheck` FAILS with TS2339
  (`WORKOS_API_KEY`/`VIPPS_*` "does not exist on type 'Env'" in lib/vipps.ts +
  lib/workos.ts): secrets only enter the wrangler-generated `Env` by leaking
  from `.dev.vars`, so the missing file breaks typecheck before it breaks
  login. The MAIN CHECKOUT may not have one either (verified absent
  2026-08-25/26). For typecheck alone, `cp .dev.vars.example .dev.vars`
  suffices — the example declares every key, which is all `wrangler types`
  needs, and empty secrets degrade safely. For real logged-in flows, copy a
  filled one from a sibling worktree
  (`ls ~/.superset/worktrees/*/*/apps/backoffice/.dev.vars`) or get values
  from the user — those are the ONLY ways to populate it: Worker secrets are
  write-only on Cloudflare, and the user REJECTED a readable Cloudflare-side
  copy (2026-08-25) — don't build one (see stack-docs). (Public
  `/bli-medlem/*` pages need no auth.)
  **A fresh worktree also fails `astro check` with ~18 TS2307 "Cannot find
  module '@stottemedlem/vipps' / '@stottemedlem/email' / '@stottemedlem/log'"**
  (hit 2026-09-09). Those are environmental, not your change: unlike `ui`
  (source-only) these packages ship `dist/`, and `pnpm story` pre-builds only
  core+db+qr. Build every workspace package once after `pnpm install`:
  `pnpm --filter "@stottemedlem/*" run build`, then re-run the check and
  expect 0 errors before reading a single diagnostic as real.
  See `docs/architecture/overview.md` + `stack-docs` (env access + per-env build gotchas).
- `packages/core/` — `@stottemedlem/core`, shared domain types/logic (incl. org
  slugs, canonical join/landing/salgsvilkår URLs, orgnr MOD11 validation).
  **`normalizeWebsiteUrl` is the ONE place a user-supplied web address is
  judged** (added 2026-09-17 for the organization's own website): it reads a
  missing scheme as https, and refuses a non-http(s) scheme, credentials in
  front of the host (`user:pass@`), a dotless or trailing-dot host, and
  anything `new URL` chokes on. Reuse it for any future address a person
  types; the value is stored normalized, so pages link it straight.
- `packages/db/` — `@stottemedlem/db` (added 2026-07-28, scaffolding step 4):
  **Timestamps come in two spellings, so never compare them raw** (hit
  2026-12-03, the yearly-support trend): columns defaulted by SQL
  (`created_at`) read `2026-03-01 12:00:00`, while ones written from code
  (`membership_agreements.activated_at`, `stopped_at`) are
  `new Date().toISOString()`, `2026-03-01T12:00:00.000Z`. As strings, a space
  sorts before `T`, so a same-day comparison across the two is wrong. Normalize
  first (`value.replace("T", " ").slice(0, 19)`, as `supportTrend` does).
  Drizzle schema + query helpers over the backoffice `DB` (D1) binding.
  `organizations` table = system of record for the **persisted, never-changing
  org slug** + public profile (orgnr, contact email, the optional own
  `website_url`, logo/banner R2 keys, DPA acceptance). The website (migration
  `0016`, 2026-09-17, specs `concepts/organization.md` + `concepts/join-page.md`)
  is the join page's one link on to the organization itself, rendered as
  "Les mer om <org name>" under Om organisasjonen and omitted when null; it is
  NOT part of `isProfileComplete`, so a missing one raises no warning. It is
  edited through the SHARED `OrgProfileFields.astro`, so a field added there
  lands on the create-org form too, and `ProfileFormValues` gaining a key
  breaks `CreateOrgScreen.stories.ts` + `OrgSettingsScreen.stories.ts` on top
  of the usual fixture files. The annual fee is NOT there any more: `organizations.annual_fee_nok`
  is legacy, backfilled into `membership_tiers` by migration 0004, and new code
  reads tiers only. **`src/schema.ts` is the annotated table inventory** (7 live
  tables: organizations, membership_tiers, supporting_members,
  membership_agreements, memberships, membership_charges, member_notices) and
  every table/column carries a doc comment saying WHY it exists, incl. which
  columns are dead (`messages_declined_at`) and which tables survive only because
  migrations are additive (`org_messages`, `org_message_recipients`). Read it
  before asking D1 what shape it holds. Migrations are
  HAND-WRITTEN SQL in `packages/db/migrations/` (no drizzle-kit), applied via
  `wrangler d1 migrations apply DB --local` from `apps/backoffice`
  (`migrations_dir` points there; local state shared with `astro dev`).
  **Every fresh worktree starts with an EMPTY local D1** (Miniflare state is
  per-worktree in `apps/backoffice/.wrangler/`) — symptom: login /callback
  dies with `Failed query: select … from "organizations"`. Since 2026-08-18
  the backoffice `dev` script self-heals this (it runs
  `wrangler d1 migrations apply DB --local` before `astro dev`); a dev server
  started BEFORE a new migration landed still needs the apply run manually
  (no restart needed — state is shared live). **The self-heal silently
  DEADLOCKED until 2026-08-20:** `wrangler d1 migrations apply` prompts
  `? About to apply N migration(s)`, turbo keeps a TTY on the task but
  multiplexes every package's output, so nobody can answer it — backoffice's
  `astro dev` never started and not one migration ran, while marketing's
  `[vite] connected` line made `pnpm dev` look healthy. Fixed by prefixing
  `CI=1` (wrangler skips the confirmation when non-interactive) — keep that
  prefix on any wrangler command a dev/CI script chains. Check the real state
  instead of trusting the log:
  `sqlite3 apps/backoffice/.wrangler/state/v3/d1/miniflare-D1DatabaseObject/*.sqlite \
  ".tables" "select * from d1_migrations;"` — a `d1_migrations` table with
  ZERO rows and no app tables is the deadlock signature (apply creates the
  bookkeeping table *before* it prompts). Slug is
  assigned once by `ensureOrganization` (also backfills orgs that predate the
  table; `/o/[slug]` still resolves legacy name-derived slugs and redirects).
  **Public org pages** (added 2026-07-28; renamed `/org/*` → `/bli-medlem/*`
  2026-08-20, spec `specs/concepts/join-page.md` — the former landing-page and
  join-entry-point concepts MERGED into one address): `/bli-medlem/[slug]` join
  page + `/bli-medlem/[slug]/vilkar` standard salgsvilkår — the two URLs Vipps'
  Faste betalinger order form requires. `/org/*` stays ROUTED in
  wrangler.jsonc purely so `worker.ts` can 301 it to the new path (printed QR
  codes / registered Vipps URLs must never break) — don't drop that route.
  Path segment lives in ONE place: `JOIN_PAGE_PATH_SEGMENT` /
  `joinPagePath()`/`joinPageTermsPath()` in `@stottemedlem/core` (also
  `joinPageUrl`, `joinPageTermsUrl` — CANONICAL-origin-only, for marketing +
  fallback). **Shareable addresses are env-aware since 2026-08-27** (branch
  staging-membership-links; staging used to show PRODUCTION links): backoffice
  code showing/encoding the shareable address (Innstillinger's "Offentlige lenker",
  `/bli-medlem/[slug]/qr` payloads) must use `shareableJoinUrl`/`shareableJoinTermsUrl`
  from `src/lib/joinLinks.ts` — `JOIN_PAGE_ORIGIN` wrangler var (set on staging
  only) falling back to `CANONICAL_ORIGIN`; note this is NOT `PUBLIC_ORIGIN`,
  which is the Vipps-callback origin (`app.` host on prod, where ALL of `/api/*`
  is routed). **The apex is the MARKETING worker's custom domain**; this worker
  gets only the zone routes listed in `apps/backoffice/wrangler.jsonc`
  (`/bli-medlem/*`, `/org/*`, `/api/qr/*`, `/medlemsbevis/*`, `/v/*`, `/V/*`),
  and any apex path NOT listed there falls through to marketing's assets and
  404s. So an address the product hands out on the apex needs TWO things: a
  zone route here, and an `isPublic()` prefix in `src/middleware.ts`. Miss the
  route and it 404s for everyone; miss the middleware and strangers get bounced
  into the login flow. Nothing local catches a missing route (dev serves the
  whole app on one origin) and staging cannot either (it hands out
  `staging.app.…`, a custom domain that serves the whole host), so production
  is the only place it shows: run `apex-routes.mjs` in `verify-public-routes`.
  **The same trap holds for a page's FILES** (2026-11-07, PR 156 went live
  unstyled): `/_astro/*` on the apex is marketing's. Astro links a stylesheet
  over 4 kB instead of inlining it, the join page's reached 4137 bytes, and dev,
  Storybook and the `app.` host all served it while the apex 404ed. So
  `astro.config.mjs` sets `inlineStylesheets: "always"`. Scripts are still only
  inlined under 4 kB, so a public page's script that outgrows that fails the same
  way. Fraunces only works there because marketing ships the same hashed woff2
  names. `apex-routes.mjs --live` now fetches a real join page's `/_astro/` files;
  run it after every deploy that touches a public page.
  Cost the QR card a live 404 on 2026-09-10: `shareableQrCardUrl` had pointed at
  `støttemedlem.no/api/qr/<slug>` since the links went env-aware, with no route
  to answer it. The card MOVED to `/bli-medlem/<slug>/qr` the same day, which
  is the durable fix: a public address that lives under the join page cannot
  fall through, because the page's route already covers it. Prefer that over
  adding a route whenever a new public address is a page's companion.
  Public pages link to EACH OTHER with relative paths (visitor stays on the
  origin they arrived at). Public in middleware (with `/favicon.ico` —
  else crawlers get bounced into the login flow), rendered by
  `PublicShell.astro` (indexable, brand attribution; admin `Shell.astro` stays
  noindex). **Neither layout does anything about scrolling (since 2026-09-10,
  branch simplify-scroll-spacing).** The iPhone status-bar compensation that
  used to live in `PublicShell` (an arrival script measuring viewport growth
  into `--sm-arrival-inset`, plus a `min-height: 100lvh` body hack) is DELETED,
  and marketing dropped `scroll-behavior: smooth`. Where a page opens is the
  browser's business; what replaces the compensation is generous top padding
  and a large bottom padding on every page in both layouts, so a clipped edge
  still reads. The rule is spec'd in `specs/concepts/opening-a-page.md`, and
  the long diagnostic history (four on-device videos, two reverts) is in the
  `preview-screenshot` skill. Do not reinstate any of it unasked. The one
  deliberate scroll left in the product is `LiveForms.astro` bringing a form's
  answer into view after a submit, which `answering-an-action.md` requires. Astro template gotcha found here twice: text + `{expr}` separated
  by a newline collapses the space ("arbeidet iNordnes") — join with `{" "}`.
  Same class, third sighting 2026-08-24: **two adjacent expressions on ONE line
  inside a component slot** — `<Text>{a} {b}</Text>` — also lose the space
  ("var 2024.Den årlige"). Fourth, 2026-08-27: **an expression followed by a
  COMPONENT tag on one line** — `{msg} <TextLink>…</TextLink>` inside `<Alert>`
  — renders "…kontakt-e-post).Fyll inn nå". Treat it as the general rule: any
  space that touches an `{expr}` boundary inside a slot is unreliable, so write
  `{" "}` explicitly. Corollary when EXTRACTING markup into a shared component:
  the original probably had `{expr}{" "}` on its own line — carry it over
  verbatim instead of "tidying" it onto one line. Building the sentence in the
  frontmatter (`[a, b].filter(Boolean).join(" ")`) is immune to all of them and
  reads better.
  **Org visual identity** (added 2026-08-12, branch org-image-editing):
  `logo_key`/`banner_key` columns (migration `0002_org_images.sql`) hold R2
  object keys in the backoffice `MEDIA` bucket binding; upload/validate/serve
  logic in `apps/backoffice/src/lib/orgImages.ts` (magic-byte sniff, PNG/JPEG/
  WebP only — SVG rejected on purpose: stored SVGs served same-origin can carry
  scripts; content-hashed keys → `?v=` cache busting + immutable caching).
  Public endpoints `/bli-medlem/[slug]/logo|banner` (already public via the
  `/bli-medlem/*` middleware rule — no `isPublic()` change needed); uploads happen on
  `o/[slug]/innstillinger` (multipart form POST, same-page handling; that page
  also edits the org NAME, mirrored to WorkOS via
  `organizations.updateOrganization` — slug never changes). Landing page shows
  the identity Facebook-style (restyled 2026-08-12, branch logo-banner-styling):
  banner as a 12:5 backdrop (max 15rem tall), logo ALWAYS in a circle with a
  subtle outline (white disc + `object-fit: contain` — the circle rule applies
  everywhere a logo is shown, incl. the back-office chrome), name beside the logo
  which overlaps the banner's bottom edge. Banner focal point:
  `banner_focus_x/y` columns (migration `0003_banner_focus.sql`,
  object-position percentages, NULL = center) chosen via a drag-the-visible-
  frame picker in `OrgImageFields.astro`, applied as `object-position` on the
  join page (spec: `specs/concepts/join-page.md`).
  **Membership tiers** (added 2026-08-19, branch vips-membership-tiering, spec
  `specs/concepts/membership-tier.md`): `membership_tiers` table (migration
  `0004_membership_tiers.sql`; backfills the old single
  `organizations.annual_fee_nok` — column now LEGACY/unused — into one tier)
  is the org's catalogue of membership levels, CRUD'd at
  `/o/[slug]/medlemskap` (archive-not-delete). **Vipps has NO product-catalogue
  API** (verified against the Recurring v3 OpenAPI spec 2026-08-19: agreements
  + charges only) — our D1 is the catalogue; each tier projects onto future
  agreements via `productName` (≤45)/`productDescription` (≤100)/`externalId`
  (≤64) with helpers + limits in `@stottemedlem/core` (`membershipTierKey`,
  `tierAgreementExternalId` = `<tierKey ≤24>:<membershipId>`; tier `key` is
  stable/immutable, unique per org; internal — never shown to admins, and the
  back office offers no per-membership link). Landing page + vilkår enumerate
  tiers cheapest-first; a card's own button carries the picked tier onward
  (`?medlemskap=<key>`) — internal navigation, not a shareable address. **Minimum
  one tier** (decided 2026-08-19, replacing an earlier placeholder-offer
  idea): org creation collects the first membership's annual fee (default
  name `DEFAULT_MEMBERSHIP_TIER_NAME` from core, changeable later) and the
  last active tier can't be archived (`archiveMembershipTier` returns null) —
  Vipps evaluates the page against a real priced product. Zero tiers exists
  only for legacy orgs (dashboard prompts; public pages degrade gracefully).
  **Member registry** (added 2026-08-20, branch scaffold-vips-test, migration
  `0005_memberships.sql`, specs `concepts/membership.md` +
  NEW `concepts/annual-period.md`): four tables, because they move on different
  clocks — `supporting_members` (the person; `vipps_sub` is how a returning
  supporter is recognized, UNIQUE per org), `membership_agreements` (the
  standing yearly Vipps arrangement, one per subscription, spans years),
  `memberships` (ONE CALENDAR-YEAR period each; unique per member+year; created
  only when money was captured — status active/lapsed is DERIVED from
  `period_year`, never stored), `membership_charges` (every payment attempt;
  `vipps_charge_id` UNIQUE = the webhook idempotency key). **The annual period
  is the calendar year** (decided 2026-08-19, specced 2026-08-20): mid-year
  joins pay a pro-rated remainder (`proratedJoinFeeNok`/`annualPeriodFor` in
  `@stottemedlem/core`), renewals cost the full fee each January — this
  REPLACED the old "renewal is an explicit payment, proration out of scope"
  wording in `use-cases/renew-annual-membership.md`. Repository helpers in
  `packages/db/src/index.ts` (`recordDraftedAgreement`, `activateAgreement`,
  `recordCharge`, `grantMembershipForCapturedCharge`, `listMembersForPeriod`)
  are all idempotent by design. (The join route, receipt page, webhook
  receiver and member-list UI, once listed here as unbuilt, all exist now —
  see below.)
  **Payment receipts** (added 2026-08-28, branch membership-receipt-emails,
  spec `specs/concepts/payment-receipt.md`): every captured charge — the join
  AND every renewal — owes its member exactly one receipt, in two same-content
  forms: the `kvittering.astro` page (renders an InfoList when the payment is
  confirmed) and a `membershipReceipt` email (`@stottemedlem/email`,
  non-declinable member notice, kind `receipt`). Since 2026-10-26 the email
  is a thank-you: the member's card shown inline (the attached PNG by
  `cid:`) and attached, the legal lines in an attached `kvittering.pdf`
  (`membershipReceiptPdf`, pdf-lib, standard Helvetica) plus a link to the
  kvittering page; the body carries the lines itself only when the PDF
  could not be made. Any member-facing words (pages, notices, card
  invitation) follow `specs/concepts/member-voice.md`: read it before
  writing copy. Sending is a comparison
  sweep, `sendOwedReceipts` in `src/lib/receipts.ts`: captured charges with no
  `member_notices` row pointing at them (migration 0010 added `charge_id` +
  a partial UNIQUE index = one payment, one receipt), 14-day lookback so a
  deploy never mails receipts for long-settled payments. Runs from the
  kvittering page, the webhook receiver (AFTER the event is applied — an email
  failure must never 500 the webhook or Vipps redelivers), and the nightly
  cron as the retry. The legal content (bokføringsforskriften § 5-1-6b jf.
  § 5-1-1 nr. 2–5, mval § 3-13 exemption) is ground-truthed in
  norwegian-receipt-law.md (this skill). Members with no email get the page
  only and are counted `unreachable` (self-limiting: they age out of the
  lookback). The fee-rule queries filter `kind = "fee-change"`, so receipt
  rows cannot disturb the 14-day fee rule.
  **Sending moved OFF the request path 2026-09-01** (branch
  receipts-off-the-request-path), because it took staging down with
  Cloudflare error 1102: a receipt draws the member's card, and one
  rasterization costs ~an order of magnitude more CPU than an entire ordinary
  request (10–80 ms healthy; the kills sat at 1600–2010 ms), so two owed
  receipts ended both the kvittering page and the webhook receiver — and dying
  before `recordMemberNotice` kept them owed, so every Vipps retry repeated
  it. Now: those two paths call `requestReceiptSweep(orgSlug, origin)`, which
  puts ONE message on the existing `vipps-events` queue and never throws; the
  `queue` handler in `worker.ts` (was a drop-everything stub) collapses a batch
  to one sweep per org, acks on success and `retry()`s on failure. A run sends
  at most `MAX_RECEIPTS_PER_RUN` (5) — the queue has the SAME CPU limit, so an
  uncapped sweep would only move the failure — and `hasMoreToSend()` asks for
  another sweep when it stopped short (only after progress, so a permanently
  failing send cannot loop). The nightly cron is still the backstop. The page
  therefore no longer knows the email has gone: it says "kommer også på
  e-post til …" until a `receipt` notice exists.
  **The receipt page's card comes with a share chooser since 2026-09-21**
  (branch receipt-social-share, rule in `concepts/member-card.md`):
  `components/ShareMemberCard.astro` is one full-width "Dette vil jeg dele"
  `<details>` button under the card, opening Facebook / Meldinger (sms:) /
  E-post (mailto:) / Kopier lenken as plain links with the card's address in
  them. Its script is plain JS because it has a story
  (`backoffice-del-medlemsbeviset`), but `astro check` still reads the block as
  TypeScript, so nothing in it may take an unannotated parameter: narrow every
  element where you find it instead of passing it to a helper (JSDoc `@param`
  does NOT help, it is ignored outside a real .js file).
  **Card + chooser is ONE component, `components/MemberCardWithShare.astro`**
  (same day, second branch share-on-card-page): the kvittering page AND
  `/medlemsbevis/[token]` both render it, so the offer cannot drift between
  them, and a new page showing a card should use it rather than composing
  `MemberCardFigure` + `ShareMemberCard` again. A card shown with the chooser
  has NO share pill; **min-side is the one surface still on the bare
  `MemberCardFigure` with its corner pill** (deliberate, not an oversight,
  but it is the odd one out now). `ShareMemberCard`'s `voice` prop picks whose
  words the shared message uses: the default `member` speaks as them
  ("medlemsbeviset mitt", the kvittering page), `anyone` claims nothing about
  who is sending it, which `/medlemsbevis` passes because whoever was handed
  the card can share on from there. **`anyone` still names a person since
  2026-09-22**: the page passes `memberName` and the invitation reads
  "<name> er støttemedlem i <org> ❤️ Vil du også bli med? ..." instead of the
  old impersonal "til en som støtter". The page keeps the name it SENDS
  (`namedMember`, undefined when the card carries none) apart from the
  `memberName` stand-in ("Et støttemedlem") its own prose falls back to, so a
  nameless card sends an unnamed invitation rather than the stand-in.
  **The one button opens the DEVICE's share sheet since 2026-09-22** (branch
  `web-share-member-card`, rules in `concepts/member-card.md`). Where
  `navigator.share` exists the script marks the `<details>` `data-share-direct`,
  gives the summary `role="button"`, and the press calls `navigator.share`
  instead of opening anything; the named places stay in the markup for every
  browser without a sheet (Firefox desktop, Chrome on macOS/Linux, script off)
  and are opened as the way out only when a share REFUSES. A cancelled share
  (`AbortError`) is not a refusal and must leave the chooser shut.
  **The card picture travels with it.** `MemberCardWithShare` passes
  `cardImageUrl` (`kort.png?v=<version>`, same origin); where
  `navigator.canShare({files})` is true the script fetches that PNG on idle and
  keeps it in a WeakMap, so the press has it in hand (an `await` inside the
  handler would spend the user activation and iOS would refuse). A press before
  the fetch lands correctly shares the link alone.
  **The address appears exactly once, and NEVER as a `url` field** (rewritten
  2026-09-22 after a device report). Both payloads are now the same shape:
  `{title, text: <invitation + address>}`, plus `files` where the picture is in
  hand. The earlier link-only payload set `url`, and an iPhone sharing to
  Messages swallowed it into a link preview and sent a body with no address in
  it, so the member's own message read as though the link fell off. Writing it
  into `text` also keeps the ø spelling a browser would punycode.
  `data-share-text` and `data-share-url` are gone from the markup;
  `data-share-message` is the one string the sheet sends, and the sms/mailto
  bodies use it too.
  **Facebook's `u=` parameter now gets the punycode origin.** Verified
  2026-09-22 that `sharer.php` shows "Not Logged In" to anyone without a
  facebook.com WEB session (both spellings behave identically), which is what
  "the Facebook button does nothing" was: the app being logged in does not help,
  since the link opens a browser. Sheet-first is the real fix on phones; the
  punycode spelling is the rule for any machine reading the address
  (`concepts/member-card.md`), and the sms / mailto / copy paths still hand a
  PERSON the ø form.
  **min-side's pill is now the odd one out twice over**: it sends
  `{title, url}` with no invitation and no picture, and its url is
  `memberCardUrl` (punycode) read off the anchor's `.href` property. Left
  deliberately unchanged on 2026-09-22; fold it into `MemberCardWithShare` if
  that gap ever matters.
  Browser-side facts about `navigator.share` (where it exists, `files`, what
  targets drop) are in `stack-docs`, flagged there as unverified.
  **The receipt page's "active" state cannot be rendered locally**: it asks
  Vipps about a real agreement, and the seeded `agr_seed_1` exists nowhere on
  apitest, so `status` stays `unknown` and the card section never renders. To
  see or drive the card + share section, write a scratch route under
  `src/pages/bli-medlem/<name>/` that composes the same components with the
  seeded card token (`5eed0001-0000-4000-8000-000000000001`), drive it with
  `drive-page` (its SKILL.md has the run), and delete it afterwards.
  Nothing had to be provisioned for this (checked 2026-09-01): both queues
  already had the backoffice worker as producer AND consumer — the consumer was
  attached for the old drop-everything stub — and `wrangler queues info
  vipps-events[-staging]` is how to confirm that. There is **no dead-letter
  queue**: after `max_retries: 5` a message is dropped, and the nightly cron is
  what re-finds the receipt still owed. Adding a DLQ is the one thing here that
  WOULD need provisioning.
  **Joining + the payment loop** (added 2026-08-20, same branch): public
  `POST /bli-medlem/[slug]/start` drafts the Vipps agreement (full annual fee
  as the agreement price, PRO-RATED initial charge) and 303s to Vipps;
  `kvittering.astro` is the redirect landing page (asks Vipps, never trusts the
  redirect — also the polling fallback); `min-side.astro?n=<manage_token>` is
  the member's own page (spec `concepts/member-self-service.md`: no login, the
  unguessable token IS the credential, offers a real stop, noindex).
  **Simplified 2026-08-31** (branch simplify-membership-page) to four things:
  the h1, the full-bleed card, ONE status line built in the FRONTMATTER
  (`statusLine` — `<tier> i <org> — <paid> kr betalt for <period>.` plus
  renews / does not renew), then the stop action. The "Dine hjerter" and "Del
  medlemsbeviset" sections are GONE: the card already shows the hearts and now
  carries its own share button, and the spec now forbids this page captioning
  its own card. `memberCardDisplayUrl` went with them.
  **A fifth thing since 2026-08-31 (PR #72): the way back.** A STOPPED
  agreement is offered a `handling=fortsett` button beside the stop, gated
  three ways — the tier must still be on offer (`getMembershipTier`, not
  `archivedAt`), the org must have Vipps keys, and `hasOtherRunningAgreement`
  must be false (never a second live arrangement). It drafts a NEW agreement
  (Vipps cannot un-stop one) and `resumeCostsNow` in `@stottemedlem/db`
  decides whether it costs anything: inside a period they already paid for it
  drafts with NO `initialCharge` and moves no money, lapsed it is an ordinary
  pro-rated join. The button must SAY which before it is pressed. See the
  constraint note further down for WHY this can only live here and not on the
  public join page.
  `POST /api/vipps/[slug]` is the per-org webhook receiver (HMAC-verified →
  401, unknown org → 404, apply failure → 500 so Vipps redelivers; `/api/vipps/*`
  is public in middleware). Shared logic in `src/lib/membership.ts`
  (`startJoin`, `syncAgreement`, `applyCharge`/`syncCharge`, `applyVippsEvent`) — the
  dispatcher ALWAYS syncs the agreement first because charge-captured beats
  agreement-activated in practice, and settles captures that arrived too early.
  **Webhook registration ("Betalingsvarsler") is AUTOMATIC since 2026-08-27**
  (branch automate-payment-reminder — there is NO manual connect button
  anymore): `ensureWebhookRegistration` + `webhookReceiverUrl` in
  `src/lib/vippsKeys.ts` (idempotent by URL comparison) run right after keys
  are saved/re-tested on `/o/[slug]/vipps` AND in every scheduled run
  (worker.ts, before reconcile, gated on `PUBLIC_ORIGIN`, logger area
  "webhooks"), storing the registration + one-time secret in Vault beside the
  keys; the page section is status-only, and "Test nøklene på nytt" doubles
  as the manual retry. Locally `VIPPS_WEBHOOK_SECRET` in `.dev.vars` stands
  in (test env only) — save-time registration fails politely on localhost
  (Vipps requires public https).
  **Worker cache gotcha this created:** the public-page cache now SKIPS any URL
  with a query string (an error message for one visitor must not be cached for
  all) and its key carries the date (the join page quotes a pro-rated price
  that changes daily) — `publicPageCache.ts` purge keys must match, incl. the
  date fragment.
  **Refunds** (built 2026-08-27, branch `refund-handling`, specs
  `problems/honouring-a-refund-request.md` + `use-cases/refund-a-payment.md`):
  ORG-INITIATED ONLY, never partial, offered on the member's page under
  Medlemmer. `refundMembershipPayment` in `src/lib/membership.ts` is the whole
  action, and the ORDER IS DELIBERATE: it stops the agreement FIRST, then
  refunds — money handed back on an agreement that renews anyway is the one
  state this must never leave behind, and a failure after the stop is
  retryable while a failure after the refund would not be. The amount is never
  ours: it refunds `summary.captured` read back from Vipps (`Charge.summary`,
  added to `packages/vipps`), and the 204 answer means the outcome is read back
  with `syncCharge`. Idempotency keys are DERIVED via `stableUuid`
  (`refund:<chargeId>`, `stop:<agreementId>`) — Vipps validates the key as a
  UUID, so a random one would let a double-press ask for a second refund.
  **The follow path is the half that is not optional:** `applyCharge` revokes
  on `REFUNDED` (`revokeMembershipForRefundedCharge` in `@stottemedlem/db` —
  nulls the charge's `membershipId`, then deletes the `memberships` row unless
  another charge still points at it), so a refund made in Vipps' PORTAL lands
  the same way, via webhook or the nightly sweep. `PARTIALLY_REFUNDED` is
  recorded and deliberately does NOT revoke (the year was still paid for); it
  can only ever arrive from the portal. Stars need no code — the scorecard
  derives from membership periods, so a revoked period takes its star with it.
  Policy lives in `@stottemedlem/core` (`refundRefusal`, `paymentState`,
  `REFUND_WINDOW_DAYS` = a real 365 days, NOT a period-scheme day) so it is
  unit-tested and so the member screen can import it without dragging in
  `cloudflare:workers`; the screen's shaping is `src/lib/refunds.ts`.
  **Known edge, accepted:** reconciliation's `rotation` group only revisits
  ACTIVE agreements, so a portal refund whose webhook was ALSO lost on an
  agreement stopped in the portal is never re-read. Webhook delivery or a
  still-active agreement covers every other case.
  **One member can hold SEVERAL agreements** (confirmed against staging D1
  2026-08-27, and it surprised us): joining, stopping and joining again drafts a
  NEW agreement with its own INITIAL charge, so one supporter can have two
  captured charges for the SAME period at the same price — on the accelerated
  calendar, minutes apart. `grantMembershipForCapturedCharge` is
  `onConflictDoNothing` per member+period, so BOTH charges end up pointing at
  ONE `memberships` row. Consequences that are easy to get wrong: refunding one
  of them must NOT delete the period (`revokeMembershipForRefundedCharge` checks
  for other charges first), and any UI listing payments must tell them apart —
  period + amount is not enough, and neither is the DAY (see the member screen's
  `whenLabel`, which adds the clock only when a day is shared). The
  duplicate-renewal alarm does NOT fire here: it only looks at RECURRING charges
  within one agreement.
  **Third consequence, found 2026-08-31: `min-side` is per-AGREEMENT while the
  member is not.** `findAgreementByManageToken` resolves ONE agreement (the
  token is per-agreement), but `listMembershipHistory` beside it is
  per-MEMBER — so any sentence on that page about the PERSON (above all
  "du blir ikke belastet igjen") must be derived member-wide or it lies:
  a member holding a stopped agreement and a live one gets promised the
  payments stopped while the other renews. `hasOtherRunningAgreement` in
  `@stottemedlem/db` is that check; use it for any new claim on that page.
  Same asymmetry to watch for in any future token-addressed member surface.
  **HANDLED since 2026-08-31** (branch fix-canceled-membership-r, PR #72 —
  this block used to say KNOWN AND UNHANDLED; it no longer is): a second
  payment for a period the supporter already bought is given back
  automatically. `redundantJoinAction` in `@stottemedlem/core` decides
  (unit-tested, no I/O), `settleRedundantPayment` in `lib/membership.ts`
  acts, and it hangs off `applyCharge` — the ONE path from money to
  membership — so it settles whichever of the three ways the news arrives
  (webhook, kvittering polling, nightly sweep). Two outcomes: `refund` leaves
  the new agreement RUNNING (the supporter stopped and rejoined; continuing is
  what they came for and Vipps cannot revive a stopped agreement, so the new
  one IS their renewal), `refund-and-stop` also ends it because another
  agreement of theirs still runs. Stop-before-refund, same order and the same
  `stableUuid` keys as `refundMembershipPayment`, wrapped in try/catch so a
  refund that fails costs an alarm and not the supporter's page.
  `periodBoughtByAgreementId` is a nullable ID rather than a boolean ON
  PURPOSE: `memberships.agreementId` is nullable and unknown provenance must
  never move money.

  **The constraint that shapes every fix in this area** (re-derived in
  discussion 2026-09-01 — read this before redesigning it): the public join
  page **charges before it knows who paid**. Identity comes from the payment
  app's consent (`sub` → userinfo) and arrives WITH the capture, so a price
  must be named on the draft before we can tell whether that person already
  holds the period. Prevention is therefore impossible there and correction
  after the fact is structural — flipping WHICH agreement survives does not
  avoid the refund, because the refund is caused by charging before knowing,
  not by who wins. The member's own page is the mirror image: it knows the
  member BEFORE Vipps, which is why resuming from min-side (`handling=fortsett`,
  `resumeCostsNow` in `@stottemedlem/db`) can draft with NO `initialCharge`
  at all and move no money. Removing the round-trip from the PUBLIC page would
  mean learning identity first (phone-number lookup, or a Vipps Login step) —
  which leaks membership status to anyone who can type a phone number.
  A duplicate payment can never create a duplicate period regardless:
  `memberships` is UNIQUE on (member_id, period_year).
  **Open question, deliberately not built:** a rejoin at a DIFFERENT tier is
  an upgrade, and today's rule refunds it and leaves the member on the old
  tier — us overruling them. Splitting on tier (same tier = accident, old
  wins; different tier = intent, new wins) is the candidate fix, but the
  pricing is the ugly part (they have paid both tiers for the period, and the
  older payment may be outside Vipps' refund window), so tier changes probably
  belong on min-side where the difference can be computed.
  **Renewals + repricing** (added 2026-08-20): `src/lib/renewals.ts`
  (`repriceAgreements`, `createDueRenewalCharges`) driven by `worker.ts`
  `scheduled` — 02:00 reconcile-then-reprice, 04:00 reprice-then-renew — with the jobs
  DYNAMICALLY imported so the worker tsconfig (no DOM lib) doesn't have to
  typecheck app libs. Both are idempotent by comparison, not by memory: a
  reprice runs only where `membership_agreements.annual_fee_nok` ≠ the tier's
  current fee, a renewal only where no charge row exists for next period. Fee
  policy (decided 2026-08-20, spec `use-cases/change-the-annual-fee.md`): a
  change hits EXISTING members at their next renewal (no grandfathering),
  history keeps what was actually paid, returning lapsed members pay the
  current fee, and the PRODUCT notifies members (member notices, below).
  **A fee change is confirmed before it saves** (added 2026-08-28, branch
  price-change-confirmation): the tier form's save, when the fee changed and
  anyone is affected, stores nothing and re-renders with a confirm box —
  `feeChangeReach` in `lib/notices.ts` counts, against the PROPOSED fee, who
  would be emailed (no opt-out) and who is unreachable; the confirm form
  re-submits the values as hidden fields with `bekreft=1`, Avbryt links back
  to the tier list. A change affecting nobody saves straight through.
  **The notice rule silently swallowed a fee RISE that the member asked for**
  — FIXED 2026-09-01 (branch skills-tier-change-notes, member tier changes),
  but read this before raising anyone's fee by any new route.
  `renewalFeeNok(standing)` is
  `min(tier.annualFeeNok, ripeFeeNok)`, and `ripeFeeNok` in
  `listMemberFeeStandings` is `newest ripe fee-change notice for
  (memberId, tierId) ?? what the member LAST PAID ?? agreement.annualFeeNok`.
  So move a member from a 200 kr tier to a 500 kr one and — with no notice row
  for the new tier — the fallback is their last payment, and the renewal
  charges **200**. The upgrade does not happen, and nothing says so until a
  renewal runs. DOWNGRADES are fine for free: `min()` lets a price cut through
  at once, deliberately ("being charged less than announced is not the kind of
  surprise the rule guards against"). Two consequences: notices are keyed
  per (member, TIER), so a notice on the old tier does not carry over; and a
  member-initiated rise needs its own consent recorded as what makes the new
  fee known — the 14-day ripeness must NOT gate it, because that rule exists
  to stop the ORGANIZATION surprising a member, not to make a member wait for
  their own choice. **How it is fixed:** a third `MemberNoticeKind`,
  `tier-choice`, written by `recordFeeChoice` in `@stottemedlem/db` (which
  skips a write when the newest record for that member+tier already says the
  same, so a double press or a repeated settle cannot pile up rows).
  `listMemberFeeStandings` now reads both kinds, and `feeMayBeChargedNow`
  (exported and unit-tested) is the ripeness rule: a `tier-choice` is
  chargeable at once, a `fee-change` still waits out the notice period.
  **A tier change is a field update, not a redraft** (BUILT 2026-09-01 —
  `changeTier` in `lib/membership.ts`, offered on min-side as
  `handling=bytt` + `medlemskap=<tierId>`, spec
  `use-cases/change-membership-tier.md`; verified against
  `UpdateAgreementRequest`): Vipps lets `productName`,
  `productDescription`, `externalId` AND `pricing.amount` change on a LIVE
  agreement — which is the whole of what a tier projects into Vipps
  (`concepts/membership-tier.md`), so moving a member between tiers needs no
  new agreement, no stop, and no second manage token. `repriceAgreements`
  already proves the mechanism. Keep the `<tierKey>:<uuid>` externalId's
  second half and swap only the key — `retierAgreementExternalId` in core does
  exactly that. Vipps goes FIRST and the local write follows (proved locally:
  with no Vipps keys the POST fails and `tier_id`, `annual_fee_nok`,
  `external_id` and the notice count are all untouched).
  **PROVED against apitest 2026-09-01** with `vt retier` (a new command in the
  rig): all four fields sent in ONE update on an ACTIVE agreement, all four
  read back changed, status still ACTIVE, same agreement id. The same run also
  settled the OTHER long-open assumption — a draft with **no `initialCharge`**
  is accepted (the resume path). Both are written into §7 and §9 of
  `docs/research/vipps-recurring-payments.md`; neither needs re-deriving. And note what `memberships` already
  does: `tier_id` + `tier_name` + `annual_fee_nok` are FROZEN per period at
  payment time, so per-period tier history needs no new storage.
  **Still NOT built, deliberately:** the `refund-and-stop` half of a rejoin at
  another tier — when the member's OLDER agreement is the survivor, the tier
  they picked dies with the stopped one and min-side is the route. Doing it
  would need the surviving agreement row, its org and the chosen tier loaded
  on the money path, off a signal (an accidental second join) too weak to
  re-price somebody from.
  **Why "pay the difference now" is not a small feature:** such a charge lands
  on a period the member already holds, so `settleRedundantPayment` would
  refund it. Any immediate-upgrade design must teach that guard the
  difference first; taking tier changes at the next renewal (which is already
  the tier spec's rule — changes never retroactively alter what was paid)
  avoids the collision, the proration maths and the refund window together.
  Renewal timing lives in core
  (`isRenewalWindow`/`renewalPeriodYear`, tested): arranged from 1 Dec, due
  1 Jan, `retryDays: 7`. The renewal charge's Idempotency-Key is DERIVED
  (`stableUuid("renewal:<agreementId>:<year>")` in core), not random, so a run
  that creates the charge and then fails to write it down cannot bill the member
  twice tomorrow. The tier form also reprices immediately on save so
  members' apps match at once.
  **Period schemes / accelerated staging** (added 2026-08-27, branch
  vip-staging-accelerated, spec section in `concepts/annual-period.md`): the
  "year" is now a `PeriodScheme` in core (`getPeriodScheme`,
  `calendarYearScheme`/`isoWeekScheme`, `periodLabel`), selected by the
  `PERIOD_SCHEME` wrangler var and exposed to app code as `periods` from
  `src/lib/periods.ts` — STAGING runs `iso-week` (week-as-year: period =
  ISO week Mon–Sun, key `isoYear*100+week` e.g. 202635, fits `period_year`
  with no migration; crons HOURLY :00 renew/:30 reconcile, worker.ts matches
  both cron sets; agreements drafted with `interval: WEEK`; fee-notice rule
  ≈6.4 real hours, retryDays 1, lookbacks 2/1 days), production stays
  `calendar-year`. Renewal window on iso-week opens SATURDAY, not a
  proportional "Dec 1" — Vipps requires a charge's `due` ≥1 REAL day out, so
  the accelerated December (~13 h) can't hold it; any future compressed
  calendar hits the same floor. Don't call the old core functions
  (`annualPeriodFor`/`proratedJoinFeeNok`/`isRenewalWindow`/
  `renewalPeriodYear`) from app code — go through `periods`; db functions
  deriving member status now REQUIRE a `currentPeriodKey` arg
  (`membershipStatus`, `listOrganizationMembers`, `getOrganizationMember`,
  `listMessageableMembers`), pass `periods.periodFor().year`. Local smoke of
  the accelerated mode: append `PERIOD_SCHEME="iso-week"` to `.dev.vars`,
  restart dev, seed a FRESH slug (public-page cache!), then the join page
  quotes "resten av uke NN/YYYY" with day-granular proration (Thursday =
  4/7 of the fee); remove the line afterwards — seeded `period_year: 2026`
  rows read as "Utløpt" under iso-week, which also happens to staging's old
  D1 rows when this deploys (expected). **Remote staging runs iso-week since
  2026-08-27** (manual branch deploy of vip-staging-accelerated; a later
  main-merge REVERTS it unless that branch merges first). Remote test
  baseline: staging D1 was empty, now seeded with the same fictitious org as
  seed.sh (`bakvendtland-skolekorps`, tok-seed-1) — seed.sh is local-only, the
  remote variant is its SQL via `CI=1 wrangler d1 execute DB --remote --env
  staging --command "..."` with `period_year` as the CURRENT ISO-week key,
  not `strftime('%Y')`. Manual staging deploy recipe (verified):
  `CLOUDFLARE_ENV=staging turbo build` → `CI=1 wrangler deploy --env
  staging` from apps/backoffice; the seeded org has NO Vipps keys, so the
  hourly crons SKIP it silently (`getVippsForOrg` → null → continue) — no
  log noise, no renewals; only a real org with keys exercises the cron path
  (an earlier note claiming reconcile noise here was wrong).
  **Heart brand mark + scorecard hearts** (added 2026-08-31, branch wry-frigate,
  specs `concepts/brand-mark.md` NEW + `concepts/scorecard.md` display rules;
  loyalty counters were briefly STARS the same day — the user replaced them
  with hearts, so don't reintroduce ★ anywhere): the RED HEART character (❤️)
  is the product's ONE symbol — the favicon of BOTH apps (character-in-`<text>`
  SVG trick, `public/favicon.svg`; marketing's was missing entirely before), it
  precedes the wordmark wherever brand attribution appears
  ("❤️ støttemedlem.no": PublicShell footer, marketing hero/404, both email
  footers, `qrCardSvg`'s default footer), AND it is what a member collects —
  `MemberOverview.hearts` in `@stottemedlem/db` is DERIVED (one per membership
  period; a full refund takes its heart), rendered by
  `components/HeartRows.astro` as a game-HUD buildup, ten ❤️ per row, no empty
  placeholders, count-form "❤️ 12" where space is tight (MemberRow, CSV
  export's "Hjerter" column). Surfaces: member detail history, member list,
  export — plus the member card, which is how hearts now
  reach min-side and the receipts (the standalone "Dine hjerter" section on
  min-side was REMOVED 2026-08-31, see the card note below). The marketing
  front page's emoji-hearts "perks" row was replaced 2026-09-23 by a real
  `memberCardSvg` for an invented member, drawn at build time next to the QR
  card showcase (spec `use-cases/sign-up-for-early-access.md` step 4). Gotcha in
  that page's CSS: `section p { margin: 0 }` outranks a bare `.class` rule, so
  style a paragraph there as `section p.<class>`. Biome's noUnused warnings
  on its frontmatter consts are false positives (Astro template use).
  **Member card + referrals** (added 2026-08-31, branch member-validity-card,
  spec `concepts/member-card.md` NEW; this REPLACES the old note that recruit
  counts / referrals / printable proof were unbuilt — they are built): the card
  is the member's proof of support — name, org + circled logo, hearts, validity,
  QR, brand attribution — drawn ONCE by `memberCardSvg` in `@stottemedlem/qr`
  and reused everywhere, so what a member shares is what they were shown.
  **ONE card, 760x1040 UPRIGHT, since 2026-08-31** (branch
  simplify-membership-page). It briefly had TWO shapes (`shape: "wide" |
  "tall"`, wide 1200x628 for link previews) — the user killed the wide one the
  same day: "we only need one version of the card… the one that's best
  suitable for mobile phones". Gone with it: `MemberCardShape`,
  `memberCardSize(shape)`, `MEMBER_CARD_TALL_*`, core's
  `MEMBER_CARD_SHAPE_PARAM`/`MEMBER_CARD_TALL_SHAPE` and the `?form=staaende`
  query, `memberCardShapeFromQuery`, the `shape` args on `memberCardOptions` /
  `renderMemberCardSvg`, render-card's `--shape`, and the `Upright*` stories.
  **Accepted cost, don't "fix" it:** og:image/twitter:image are now portrait,
  so feeds that preview 1.91:1 crop the card to its middle (name, chip,
  hearts, top of QR). That was the trade the user made.
  **The card is a self-contained block, and every layout number in it is
  coupled**: `drawCard` centres one stacked block between the header band and
  the footer rule, so shrinking a piece does not tighten the card, it opens a
  hole in the middle — each shrink has been paid for by dropping the canvas
  (1120→1040→960→860). Before changing any of them, confirm with
  `render-card --raster` and re-decode with `verify-qr` — a smaller QR is only
  smaller until it stops scanning.
  **A QR gets smaller by SAYING LESS, not by being drawn smaller** (2026-09-09,
  branch membership-qr-footer): the code used to carry the join address with
  the referral on it, which took 41 modules and grew with the org's slug (45
  for a long one), so it needed the middle of the card. It now carries a short
  fixed-length scan address in CAPITALS (`memberScanUrl` in core → `/v/<26
  base32 chars>`, an Astro route that 302s to the same `?verva=` join page),
  which is 29 modules, and the code moved into a footer beside the brand
  attribution — the attribution stepped up to the 24pt middle size there, and
  the streak heart grew 176→200. Full reasoning, the alphanumeric-mode fact and
  the routing gotchas: `qr-codes.md`. Prove a resize with
  `verify-qr --shrink`, which reports the narrowest the whole drawing may be
  and still decode (this change: 328 px → 239 px).
  Review card artwork with the `render-card` skill, not in Storybook alone.
  `MemberCardFigure.astro` is now a bare `<img>` (no `<picture>`). **Corrected
  2026-09-10:** it is NOT full-bleed any more (this doc said so until then).
  **Where it SITS and what stands there while it loads moved to
  `MemberCardCanvas.astro` (2026-09-14, branch card-skeleton-heartbeat)**;
  `MemberCardFigure` is now the picture, the share pill and the wordless-card
  check, wrapped in that canvas. The canvas sits inside `PublicShell`'s reading
  column, keeping the gutter published as `--sm-page-gutter` (don't hard-code
  1.25rem), with `margin: 0.75rem auto` and `max-width: 24rem` so an upright
  card does not become a poster. It RESERVES ITS SPACE before the drawing
  arrives: the figure carries `--sm-card-ratio: <w> / <h>` from
  `memberCardSize()` and the img an `aspect-ratio`
  (`specs/concepts/opening-a-page.md`).
  **That reservation was BROKEN from the day the card was embedded until
  2026-09-14, and only `drive-page --delay` could see it:** `margin: … auto`
  centres the figure, and auto side margins also stop a grid item (every
  `Stack` is `display: grid`) stretching to its track, so the box was as wide
  as its contents and an `<img>` with no bytes yet is 0 wide, so the whole card
  took NO space until its picture landed, and everything below it jumped.
  `width: 100%` on the figure is the fix. General rule for any picture whose
  space is reserved: **state the width, never inherit it from the picture**,
  and prove it by measuring the box in BOTH states.
  **The waiting box is not blank.** It holds `memberCardSkeletonSvg()` from
  `@stottemedlem/qr`, drawn by the card's OWN layout functions (`cardFrame`,
  `memberBlock`), so the skeleton's streak heart lands on exactly the drawn
  one's x/y/size and the card fades in over it without anything moving. The
  heart beats (0.85s lub-dub, contracting to 0.93) while the card is on its
  way, and holds still under `prefers-reduced-motion`. A unit test in
  `packages/qr/src/memberCard.test.ts` pins skeleton heart == card heart across
  seven shapes of card. **The trap it caught: a skeleton built by merging the
  caller's words with defaults** (`{...defaults, ...options}`) silently adds a
  member-number line the card does not have and moves the heart 16px, so take
  the words whole or take the defaults whole, never a mix. Stories:
  `backoffice-medlemsbevis-lastes--*` (`Arriving` loops the transition).
  An optional `shareUrl` puts a share
  pill in the card's bottom-right (`navigator.share` → clipboard → plain navigation; drive
  both branches with `drive-page`). It is shared by min-side, kvittering AND
  `/medlemsbevis/[token]`, so a change there lands on three public pages.
  Public at `/medlemsbevis/<cardToken>` (+ `/kort.svg`, `/kort.png`), embedded
  on min-side, kvittering and the receipt email (which now LEADS with the card
  and attaches the PNG). **The PNG is stored, not re-rendered** (2026-09-01):
  `storedCardPng(cardToken, svg, width)` in `src/lib/cardImage.ts` keeps it in
  R2 (`MEDIA`) under `cards/<token>/<sha256 of the SVG>.png`, so the DRAWING is
  the cache key — a new period, heart, recruit, name or logo is a different key
  and nothing needs invalidating. Measured through `/kort.png`: 1089 ms drawn,
  then 43 ms and 10 ms; a renamed member 375 ms and a different digest; the
  name reverted, 12 ms and the original picture back. Prove it with
  `routes.mjs … --repeat 3` (ms + digest per response). Two things to know
  before touching that bucket: a card that changes leaves its previous PNG
  behind (nothing prunes them — small, and a card changes a few times a year),
  and the pictures share `stottemedlem-media` with the org logos and banners,
  so **any R2 lifecycle rule must be scoped to the `cards/` prefix** — a
  bucket-wide expiry would delete identity images that must live forever. Two separate secrets, and confusing them is the one
  real hazard here: `supporting_members.card_token` is safe to post publicly,
  `membership_agreements.manage_token` can STOP the membership — never render
  the latter anywhere shareable. Referral: the QR carries `?verva=<cardToken>`
  → hidden field on the join form → `membership_agreements.referred_by_member_id`
  (the joiner is still anonymous at draft time) → copied onto the member at
  activation, set once and only for a member row being CREATED (a returning
  supporter was not recruited today). `recruits` is derived, joins-with-a-payment
  only, and now sits on `MemberOverview` — so any new `MemberOverview` fixture
  needs it. Migration `0011_member_card.sql` backfills a card token for every
  existing member. Rendering/route details: `qr-codes.md` in this skill.
  **Renewal-loop verification state (updated 2026-08-26, branch
  recurring-payments-mgmt):** rehearsed against real apitest — join/activation/
  pro-rated initial charge, a real renewal charge captured on its due date,
  webhook signature + tamper + unknown-org contracts (200/401/404), a
  charge-failed event NOT trusted (product asked Vipps, recorded DUE),
  reconcile via `cron.sh "0 2 * * *"` finding 4 provider-known/product-unknown
  charges on a real agreement and settling every captured one into the single
  2026 membership (idempotent), 04:00 job twice = no reprice (fees aligned),
  no renewal arranged (out of Dec-window), no double-arrange. Vipps special
  test amounts are øre passed as decimal NOK (`vt charge --amount 1.51` = 151
  øre = insufficient funds). The failing-renewal charge chr-TCYB7Em SETTLED
  2026-08-27 as CANCELLED, not FAILED — a concurrent session cancelled every
  open charge on the shared agreement agr_Mt2LutK, so the literal FAILED
  status was never observed (would need a dedicated agreement + ~8 days).
  Same code path regardless: reconcile pulled CANCELLED into D1 and the
  standing grace correctly ends with any settled status (only
  OPEN_CHARGE_STATUSES grant it). **The list that follows is now consolidated,
  with a re-check command per line, in `go-live-readiness.md`: read that when
  the question is "are we ready for live testing?", and keep the two in sync.**
  Remaining before go-live (assessed
  2026-08-28, revised 2026-09-02 after rebasing onto main): apitest —
  rejoin-after-stop rehearsal, live lapse flip in the member list;
  December-only (main's iso-week staging can now rehearse these on the
  accelerated clock) — in-window renewal arrangement, double-arrange guard,
  turn-of-year flip; production-only — real Vault key reads (local always
  uses the .dev.vars fallback), deployed cron actually firing, one scheduled
  run auto-registering the org webhook (`ensureWebhookRegistration` runs
  every scheduled tick since main's key-store work) and a genuine delivery
  verifying, one real-money join+stop. RESOLVED by main since 2026-08-28:
  PUBLIC_ORIGIN is set in wrangler.jsonc for prod + staging; webhook
  registration is automatic, not a manual go-live step. **The card-grace gap
  found on the 2026-09-02 rebase is FIXED (2026-09-08):** `findMemberCardByToken`
  now reports `membershipStanding` like the member list, so a member mid-retry
  in January keeps a valid card. It also names the period the renewal is being
  taken for rather than the one that just ended, via the new `coveredPeriod` in
  @stottemedlem/db (same two branches as `membershipStanding`, so period and
  standing cannot disagree); `MemberCard` carries it as `coveredPeriodYear`.
  `listMembersForPeriod` deliberately keeps the bare `membershipStatus`: it is
  about one named period, not about a member today, and nothing calls it.
  Also observed: unapproved drafts go EXPIRED
  on Vipps' side once their approval token dies, and reconcile corrects them —
  the orphan-draft story resolves via EXPIRED without waiting out the 14-day
  abandonment window. Charges stay DUE through the retry window on apitest
  (observed 7h past due before the cancellation). The
  lapsed-while-retrying bug this rehearsal confirmed is FIXED (2026-08-26,
  commit "Lapse waits for the payment to definitively fail"):
  `membershipStanding` in @stottemedlem/db keeps a member active while an
  OPEN_CHARGE_STATUSES renewal charge exists for the current period; both
  member queries feed it; specs membership.md + curate-member-list.md state
  the retry grace.
  Mid-period stop REHEARSED 2026-08-26 end-to-end with a real agreement
  (agr_gTdL3vU) drafted by the product's own join flow: approval in the MT app
  captured the pro-rated INITIAL instantly; with NO webhook registered,
  reconcile alone settled the whole join (agreement ACTIVE, member created
  from userinfo, 2026 membership granted); min-side rendered by manage token
  (bogus token → 404), POST stop → Vipps STOPPED + D1 stopped_at + page shows
  "ut 2026"; renewal job reads only status='ACTIVE' agreements
  (listActiveAgreementsWithTier) so a stopped agreement can never be
  re-arranged — 0 RECURRING rows after a job run. Still not rehearsable until
  December: the in-window double-arrange guard. Fixed 2026-08-26: webhook route now uses the tolerant
  Vault read (`readStoredKeys`) so a key-store outage in the test env falls
  back to `.dev.vars` instead of 500ing every delivery (spec
  `concepts/vipps-api-keys.md` updated to match).
  **Member list** (added 2026-08-24, spec `use-cases/curate-member-list.md`):
  `/o/[slug]/medlemmer` (list, `?sok=` search) + `/o/[slug]/medlemmer/[memberId]`
  (history + the one editable thing, contact details). Queries live in
  `@stottemedlem/db` (`listOrganizationMembers`, `countMemberStandings`,
  `matchesMemberSearch`, `getOrganizationMember`, `updateMemberContactDetails`);
  status is DERIVED (never a column, never settable) and a supporter with no
  completed payment renders as "Ikke betalt", not lapsed.
  **The member's page links their CARD since 2026-09-21** ("Se medlemsbeviset"
  under Støttehistorikk, spec'd in `curate-member-list.md` step 10 +
  `member-card.md`): the page passes `cardUrl` (`memberCardUrl` over
  `ensureMemberCardToken`, only for a member with history and not erased) and
  the screen shows nothing when it is null. The stories derive the same rule in
  `cardUrlFor`. It is an ABSOLUTE href, which `StoryScreen`'s route rewriting
  leaves alone, so `drive-page` can assert it verbatim on the story
  (`assert=a[href="https://xn--stttemedlem-hgb.no/medlemsbevis/kort-m-1"]`).
  **The member cards print as A4 sheets since 2026-09-22** (branch
  `hk/member-cards-pdf`, spec `specs/use-cases/print-member-cards.md` NEW):
  `/o/[slug]/medlemmer/medlemsbevis?periode=<key>` renders every member of a
  period as their card, ten per sheet since 2026-10-26 (5x2; the card is a
  credit card's shape, its edge printed at exactly 53.98 x 85.6 mm with a
  3.18 mm radius, all derived from `MEMBER_CARD_INSET`/`MEMBER_CARD_RADIUS`
  exported by `@stottemedlem/qr`), a thin rounded cut line on each card's
  edge (it replaced corner marks), no shadow. It was six per sheet at a bank
  card's height until then. **It is the
  browser's print dialog, not a server-made PDF**, decided with the user: one
  rasterization costs ~1 s of Worker CPU, so a real .pdf for a big org would
  hit the CPU limit; the print page is vector, free, and any size. Past
  periods are derivable with NO schema change: `listMemberCardsForPeriod` +
  the pure, tested `memberCardsForPeriod` in `@stottemedlem/db` count hearts
  and recruits as they stood at the end of that period (a recruit counts once
  their first paid period is <= the chosen one); erased and never-paid
  members get no card. `printedMemberCardOptions` in `lib/memberCard.ts`
  passes the logo as its public URL, not base64, so 100 cards do not carry
  the logo 100 times. Things that bit: (1) the page deliberately renders
  OUTSIDE `OrgScreen` (a sheet is a document; the chrome would only be
  something to hide in print), with `is:global` print rules resetting the
  Shell's body padding; (2) inline SVG via `set:html` gets NO Astro scope
  class, so its selectors need `:global(svg)`, and the card's drawn shadow
  is dropped with CSS `filter: none` on `[filter]`, which overrides the SVG
  presentation attribute; (3) `Button.astro` spreads no extra attributes, so
  `data-print` sits on a wrapping `<span>` and the click is delegated on
  `document`; (4) the page's `<title>` uses a colon, not the spaced dash the
  other pages use, because the writing-rules check reads template strings too.
  Review loop: stories `backoffice-medlemsbevis-til-utskrift--*` + the new
  `preview-screenshot/print.mjs` (page count is the assertion), and the print
  button is proved with `drive-page --stub 'window.print = ...'`.
  **The MEMBER NUMBER is the one member fact that is STORED, not derived**
  (added 2026-09-11, branch add-member-number, spec
  `specs/concepts/member-number.md` NEW, migration `0015_member_number.sql`):
  `supporting_members.member_number`, unique per (org_id, member_number), is
  the member's place in the order of people who started backing that org. It
  is handed out by `assignMemberNumber` in `@stottemedlem/db`, called from
  `grantMembershipForCapturedCharge`, the ONE path from money to membership,
  so a supporter whose payment failed never takes one and a rejoin keeps the
  one they had (the `member_number IS NULL` guard is the whole immutability
  rule; every money path reaches it and every later one changes nothing).
  Next = `max(...) + 1` per org, never `count + 1`: a member leaving must not
  renumber anybody. It deliberately SURVIVES `anonymizeMember` (it names no
  person and holds the order of everyone after them) and a refund. Storing it
  is the exception to "every card is derived", and the reason is in the spec:
  anything counted out of today's register would move the day someone else's
  payment was given back. Surfaces: the card (`memberNumber` on
  `MemberCardOptions`, drawn small-caps under the name, and it MUST be in
  `memberCardVersion`'s facts array in `lib/memberCard.ts`, or a changed
  number would serve a stale picture), MemberRow, MemberDetailScreen,
  `eksport.csv.ts` (first column), min-side (as TEXT, deliberately repeating
  the card because a picture cannot be copied; spec'd as the one exception to
  member-self-service.md's "never captions its own card"). Search matches it
  WHOLE via `memberNumberMatching` (a fragment match would hit every phone
  number containing those digits). Wording lives in ONE place,
  `memberNumberLabel` in `@stottemedlem/core`; the card spells its own CAPS
  variant because `packages/qr` does NOT depend on core. Adding it broke the
  usual two fixture files plus `packages/db/src/index.test.ts`'s `overview()`
  literal. Expect that cycle for any new `supporting_members` column.
  **Standing is FOUR values, not two** (added 2026-08-31, branch
  member-status-filters): `memberStanding(entry)` in `@stottemedlem/db` folds
  the two derived facts — `status` active/lapsed and `renewing` (any ACTIVE
  agreement) — into `renewing | ending | lapsed | unpaid`, and `unpaid` wins
  over everything because a supporter recorded on approval has a live
  agreement seconds before any money lands. **`ending` is the one that was
  missing**: a member who cancels in the VIPPS APP stays fully active until
  their period runs out, and the product already knew (webhook/reconcile set
  the agreement STOPPED — verified against staging D1) but only whispered it
  in a prose sentence, which is exactly the complaint that prompted this.
  `countMembersByStatus` is GONE — it also mis-counted `unpaid` people as
  lapsed. The WORDS and the filter pills live in
  `apps/backoffice/src/lib/memberStanding.ts` (`standingLabel`,
  `standingDescription`, `MEMBER_FILTERS`, `memberFilterFor`), imported by the
  row, the member page AND `eksport.csv.ts`, so the three can't disagree —
  put any new member-facing wording there, not inline in a screen. List pills
  are plain `?status=<key>` links (Norwegian keys: `aktive`, `fornyes`,
  `slutter`, `utlopt`, `ikke-betalt`) that compose with `?sok=`; each pill's
  count is over the WHOLE register, never the narrowed view. Two conventions this
  established, worth following for new back-office screens: (1) the page is thin
  — `requireOrgAccess(session, slug)` in `src/lib/orgAccess.ts` resolves the org
  + checks WorkOS membership (an org you may not see and one that does not exist
  are deliberately identical), then it loads data and renders a `*Screen.astro`;
  (2) that screen is a pure presentational component with a `.stories.ts`, which
  is the ONLY way to see an auth-gated page (see `preview-screenshot`) — fixtures
  shared via `components/memberFixtures.ts`. The whole list is loaded and
  filtered in the screen on purpose, so counts do not move while you search.
  **Org messages are REMOVED** (built 2026-08-25 as PR #32, removed
  2026-08-28, branch price-change-confirmation; specs
  `concepts/org-message.md` + `use-cases/keep-supporters-in-the-loop.md` +
  `problems/supporters-never-hear-back.md` all RETIRED): the product no
  longer carries an organization's own email to members — the member list
  offers a CSV export instead (`/o/[slug]/medlemmer/eksport.csv`,
  semicolon+BOM Excel-friendly via `csvDocument` in core, spec
  `use-cases/export-member-list.md`), and member NOTICES (fee changes) remain
  the only product-sent email. Gone with it: `/o/[slug]/meldinger`,
  `/bli-medlem/[slug]/meldinger-av` (must 404 now), `lib/messages.ts`,
  `memberUnsubscribePath`, the email package's `orgMessage`, the db message
  helpers, the ORG_MESSAGES binding + org-messages queue config (worker.ts
  keeps a drop-everything `queue` stub because the vipps-events consumer is
  still declared). The `org_messages`/`org_message_recipients` tables and
  `messages_declined_at` column stay in deployed DBs (additive migrations)
  but nothing reads them; the provisioned `org-messages(-staging)` queues on
  Cloudflare are simply unused. Useful harness pattern that survives the
  feature — with limits found 2026-08-28: a scratch `pnpm dlx tsx` script in
  `apps/backoffice` with wrangler's `getPlatformProxy({ configPath:
  "./wrangler.jsonc", persist: true })` (same live local D1 as `astro dev`)
  can drive app libs, no auth or queue needed — BUT (1) the script must live
  IN `apps/backoffice` (a scratchpad path can't resolve workspace deps),
  (2) it must be `.mts` (a bare `.ts` outside the package transpiles as CJS
  → "Top-level await is not supported"), and (3) it CANNOT import any lib
  that transitively imports `cloudflare:workers` — tsx dies with
  ERR_UNSUPPORTED_ESM_URL_SCHEME, and `src/lib/periods.ts` does exactly
  that, so most period-aware libs (notices, membership, renewals) are out
  of reach this way. For those, validate via unit-tested core/db functions
  + HTTP against `astro dev` instead. Simpler case (2026-12-03): a pure lib
  with no `cloudflare:workers` import (e.g. `src/lib/materials.ts`) runs from
  a scratchpad `.ts` that imports it by absolute path, run from
  `apps/backoffice` with `npx tsx --conditions=import <file>`. Without the
  flag tsx fails with ERR_PACKAGE_PATH_NOT_EXPORTED, because the workspace
  packages export only an `import` condition.
  **Reconciliation** (added 2026-08-21, spec `concepts/payment-reconciliation.md`):
  `src/lib/reconcile.ts` (`reconcileOrganization`) runs FIRST in the 02:00 job.
  Webhook delivery is at-least-once, which also means at-most-never — a real
  captured renewal was lost this way when its receiver URL died — so the product
  re-reads Vipps instead of trusting that it was told. Per agreement it calls
  `getAgreement` + `listCharges` and makes D1 match; `listCharges` is the only
  thing that can find a charge Vipps has and we have NO row for. Which
  agreements a run visits comes from `selectAgreementsToReconcile` in
  `@stottemedlem/db`: suspicion first (open charge due on/before today, captured
  charge with no membership, PENDING draft < 14 days old), then a rotation over
  ACTIVE agreements ordered by the new `last_reconciled_at` column (migration
  `0007_agreement_reconciliation.sql`; NULLs sort first in SQLite), capped at
  250 per org per run so a night's cost is predictable. A failed read is NOT
  marked reconciled, so it goes first next time; drafts too old to chase are
  counted and logged rather than silently dropped. Idempotent, and it never
  ASKS for money — but it is no longer purely read-only (changed 2026-08-31):
  it runs charges through the same `applyCharge` as the webhook, which
  **refunds** a payment landing on a period another agreement already bought.
  **So a change to the money path reaches rows that already exist, the moment
  it deploys** — reconciliation works by comparison, not memory, so it
  re-applies every charge in `CHARGE_LOOKBACK_DAYS` under the NEW rules. That
  is the point (it is how the 31.8.2026 staging double-payment heals itself),
  but it means merging a money-path change and deploying are the same event as
  far as real money is concerned. The receipts sweep bounds the same risk
  deliberately with its 14-day lookback; reconciliation does not. **Testing the cron locally: USE
  `bash .claude/skills/vipps-test-rig/cron.sh "0 2 * * *"`.** It already does
  the whole dance (build, `wrangler dev --test-scheduled`, wait for health,
  trigger, print only the lines this run added, tear down) and it lives in
  `vipps-test-rig` where nothing about the name suggests it, so it gets missed
  and re-done by hand (cost a detour 2026-09-15). By hand it is: build, then
  `wrangler dev --test-scheduled` and hit
  `/cdn-cgi/handler/scheduled?cron=0+2+*+*+*` (NOT `/__scheduled`, which our
  custom fetch handler swallows into a /login redirect). **A sweep that logs
  nothing usually means empty Vipps keys in `.dev.vars`, not a healthy run**:
  every org is skipped before reconciliation; see `vipps-test-rig`. Two traps
  if you do hand-roll it: never truncate a `nohup` log in place (`: > log`
  leaves the writer's offset, so the file fills with NULs and greps read empty;
  cron.sh counts lines before/after instead), and the job runs in
  `ctx.waitUntil`, so give it seconds after the 200 before reading the log.
  The `vipps-test-rig`
  skill has a recipe for proving reconciliation against a real agreement.
  `PUBLIC_ORIGIN` is now a wrangler var per env (the deployed origin): a
  scheduled job has no request to derive the origin from, and worker.ts now
  typechecks `lib/membership.ts` transitively, so it must exist on the
  generated `Env` too — not just in `src/env.d.ts`.
  **Public org pages are stale-while-revalidate cached** in
  `worker.ts` (named cache `public-org-pages`, key = origin+path, no query/
  trailing slash; `x-sm-cache: hit|miss` header; every visit revalidates in
  the background via `ctx.waitUntil`, 7-day s-maxage backstop; only 200s
  without Set-Cookie are stored) — cache is per-datacenter, so back-office
  saves do a best-effort same-POP purge (`src/lib/publicPageCache.ts`; keep
  cache name/key shape in sync with worker.ts). Verified in dev: the custom
  `worker.ts` fetch handler DOES run under `astro dev` (workerd), so
  miss→hit→stale-then-fresh is testable with curl.
- `packages/vipps/` — `@stottemedlem/vipps` (added 2026-08-10, scaffolding
  step 5): typed Vipps MobilePay client — access token (pluggable cache, KV in
  the Worker via `apps/backoffice/src/lib/vipps.ts`), Recurring v3
  agreements/charges, Webhooks v1 registration + delivery HMAC verification.
  Web-standard APIs only (fetch + Web Crypto), runs on workerd and Node.
  `VIPPS_API_BASE_URL` picks the environment: **apitest.vipps.no everywhere
  except production**, and since 2026-08-18 it is the only Vipps env config —
  **each org's own sales-unit keys** are added by its admin at
  `/o/[slug]/vipps` (validated live against Vipps before storing; spec
  `specs/concepts/vipps-api-keys.md`), stored per org in **WorkOS Vault**
  (`apps/backoffice/src/lib/vippsKeys.ts`; client factory `getVippsForOrg`
  in `src/lib/vipps.ts`). Vault enablement smoke:
  `pnpm --filter @stottemedlem/backoffice run vault-smoke`. Read-only
  credential smoke (keys via env vars):
  `pnpm --filter @stottemedlem/vipps run smoke` (refuses prod).
  **Local end-to-end rig (added 2026-08-20, branch scaffold-vips-test):**
  `run recurring-test` (packages/vipps/scripts/) drives a REAL yearly
  agreement on apitest from the CLI — draft (+ a QR to scan with the Merchant
  Test app) → poll → userinfo → charges → renewal charge → stop — plus
  `listen`, a local receiver for the three URLs Vipps calls back into
  (`/retur`, `/min-side` = the mandatory management page, `/webhook`
  HMAC-verified), exposed by `run tunnel` (cloudflared quick tunnel writing
  `.vipps-tunnel`; NEW URL every restart, so re-register webhooks). Keys come
  from `apps/backoffice/.dev.vars`; those same four vars are a test-env-ONLY
  fallback in `getVippsForOrg` when an org has no Vault keys. Runbook +
  prerequisites (MT app, test users, PIN 1236):
  `docs/vipps-local-recurring-test.md`. API
  behaviour ground truth: `docs/research/vipps-recurring-payments.md` +
  stack-docs "Vipps API mechanics" + "WorkOS Vault".
- `packages/email/` — `@stottemedlem/email` (added 2026-08-24, branch
  member-notices, spec `specs/concepts/member-notice.md`): the ONLY way the
  product speaks to a member — Resend REST client (fetch-only, batched at 100,
  a rejected batch counts as nobody told) plus the notice copy itself
  (`feeChangeNotice`, `membershipReceipt`, Norwegian).
  **Resend's BATCH endpoint does not accept attachments** (verified against the
  docs 2026-08-31: "The `attachments` field is not supported yet" on
  `/emails/batch`), so since the member card `createResendSender` splits —
  a message with `attachments` goes one-at-a-time to `POST /emails`, everything
  else still batches — and results are re-assembled IN THE CALLER'S ORDER,
  because `sendOwedReceipts`/`notices` read results by position. Keep
  attachments to the few messages that want them.
  **Reading Resend's docs:** the rendered HTML is a JS shell that greps as
  noise; append `.md` to any docs URL for the source
  (`resend.com/docs/api-reference/emails/send-batch-emails.md`) and grep that.
  `resend.com/docs/llms.txt` is the index. **The sending address is always ours**
  (`EMAIL_FROM_ADDRESS` var, `noreply@xn--stttemedlem-hgb.no`) — a provider only
  sends from a domain we own; the org is the display name + `reply_to`.
  `RESEND_API_KEY` is a secret; **absent = `createLoggingSender()`**, which
  prints the notice and reports `sent: false`, so nothing is recorded as told
  and nobody's price moves. That fallback is what makes the whole flow testable
  locally with no provider account. Wiring: `apps/backoffice/src/lib/email.ts`
  (sender) + `lib/notices.ts` (who is owed one).
  **The 14-day rule** (decided 2026-08-24): a member is charged the fee they
  have known for ≥14 days, never a newer one — `renewalFeeNok()` in
  `@stottemedlem/db`, and `member_notices` (migration 0008) is the evidence
  that decides it. What they were TOLD beats what they last PAID, and both beat
  `membership_agreements.annual_fee_nok` (repricing overwrites that column, so
  it is only a last resort). Notices are sent from the tier form on save AND
  from both nightly crons as the retry; the nightly path needs `PUBLIC_ORIGIN`
  (a scheduled run has no request to derive a member's URL from) and is
  therefore a no-op in local dev unless you set it.
  **`RESEND_API_KEY` is set in PRODUCTION ONLY** (decided 2026-08-25) — from
  `apps/backoffice`, `wrangler secret put RESEND_API_KEY`, no `--env`. Staging
  is deliberately left unset so it falls back to the logging sender: staging's
  D1 holds test members with undeliverable addresses (`…@eksempel.example`),
  and those bounces would land on the SAME verified domain production sends
  from, damaging the real sending reputation. Don't "fix" the missing staging
  secret. If staging ever must send for real, give it its own verified
  subdomain in `EMAIL_FROM_ADDRESS` first, then
  `wrangler secret put RESEND_API_KEY --env staging`.
- `packages/qr/` — `@stottemedlem/qr`, shared QR code/card generation, split
  isomorphic/node/browser (see qr-codes.md before touching QR anything).
- `packages/ui/` — `@stottemedlem/ui` (added 2026-07-28), the shared UI
  primitives all backoffice screens compose from: `.astro` components (Button,
  TextField, TextArea, Checkbox, Alert, Card, CardFooter, Stack, Heading, Text,
  TextLink, BackLink, InfoList) + `tokens.css` (all
  colors/type/space — restyle here, not in components) + `base.css`.
  **`OrgIdentityHeader.astro` (moved here 2026-09-04) is THE one presentation
  of an organization** (banner backdrop, circular logo, name): the public join
  page, the receipt, the member card's public page (`/medlemsbevis/<token>`,
  since 2026-09-21: it is the "Se og del medlemsbeviset ditt" link in the
  receipt email, NOT min-side, which is the manage link and still has no
  header) AND the back office's own chrome (`OrgScreen`, above every screen,
  since 2026-09-23) all render it, fed
  by `apps/backoffice/src/lib/orgImages.ts`'s `orgIdentity(org)` — never
  re-draw a logo/banner by hand elsewhere. Adding it to a page is one import +
  `<OrgIdentityHeader {...orgIdentity(org)} />` above the content, and the
  spec list of where it appears (`concepts/join-page.md`, "one thing shown in
  every place") must gain that page. To SEE it locally with real images, the
  seeded org needs `verify-public-routes`' `seed-images.sh` after `seed.sh`
  (name-only otherwise). Its `OrgIdentityHeader.fixtures.ts`
  holds drawn SVG data-URI logo/banner for stories (no binaries, no real org).
  **Importing a plain `.ts` module through the `./components/*` wildcard
  export needs the `.ts` extension on the path**
  (`@stottemedlem/ui/components/OrgIdentityHeader.fixtures.ts`): the export
  map adds no extension, `.astro` imports carry theirs, and without it only
  `astro check` in the backoffice fails (TS2307) — biome and Storybook stay
  green (hit 2026-09-04). Token
  values DELIBERATELY mirror the marketing identity (decided 2026-07-28 after a
  trendy-font detour was reverted): Fraunces 650 "SOFT" 50 headings, golden
  moss CTA `#3d6b3f` with white text + darker hover (amber `#f2b64a` until
  2026-09-04), palette lifted from
  `apps/marketing/src/pages/index.astro` — keep the two in sync if marketing
  rebrands. Display font swaps = tokens.css `--sm-font-display*` + the base.css
  @import + the @fontsource dep. Ships
  SOURCE (no build step) — the backoffice `astro.config.mjs` lists it in
  `vite.ssr.noExternal`. **Storybook** (since 2026-07-28, replacing earlier
  dev-only story pages): root alias `pnpm story` / `pnpm stories` (added
  2026-08-31; pre-builds core+db+qr first — the backoffice screen stories
  import `@stottemedlem/qr`, so without its `dist/` the build dies with
  "Failed to resolve entry for package") or
  `pnpm --filter @stottemedlem/ui run storybook`
  (**no fixed port** since 2026-09-10: the script is a bare `storybook dev`, so
  Storybook takes a free port itself, opens it in the user's browser, and two
  worktrees never fight over one. For your OWN headless start use
  `.claude/skills/preview-screenshot/story.sh start`, which pre-builds
  core+db+qr, passes `--no-open` and prints the port (`story.sh port` /
  `url <id>` / `stop` afterwards). Do not pass your own `-p` (it re-arms an
  interactive "port not available" prompt that hangs a background start), and
  do not assume 6006/6007. Confirm the instance is YOURS with
  `curl -s localhost:$PORT/index.json | python3 -c "import sys,json;
  print([k for k in json.load(sys.stdin)['entries'] if '<your story>' in k])"`,
  and shoot `iframe.html?viewMode=story&id=…` on that port. Verified
  2026-09-10) via the community
  `@storybook-astro/framework` (Storybook 10 +
  Astro 7; storybook-astro.org).
  Pinned at `storybook` + `@storybook/builder-vite` `^10.5.10` and
  `@storybook-astro/framework` `^1.10.0` (upgraded and re-locked deliberately
  2026-08-31; `build-storybook` verified green). Framework 1.11.0 exists but is
  held back by the workspace's 7-day `minimumReleaseAge` quarantine — that is
  policy, not a bug, so do not fight it with `minimumReleaseAgeExclude`.
  **Running Storybook can rewrite `packages/ui/package.json` and break CI**
  (hit 2026-08-31): an automigration bumped those specifiers in the MANIFEST
  while leaving `pnpm-lock.yaml` alone, so `pnpm install --frozen-lockfile` — the
  FIRST step of ci.yml — dies with "specifiers in the lockfile don't match
  specifiers in package.json" before a single test runs. Nothing local catches
  it: test/typecheck/build/lint all stay green against the already-installed
  node_modules. **The `verify-workflow` skill DOES catch it** (tested by
  re-breaking it deliberately 2026-08-31: `run-steps.mjs .github/workflows/ci.yml
  check` exits 1 on "Install dependencies" with ERR_PNPM_OUTDATED_LOCKFILE) —
  which is the argument for running it before every push, not just after
  editing a workflow. Bare `pnpm install --frozen-lockfile` is the same check,
  cheaper. Fix it by re-locking deliberately (`pnpm install`), not by hand-
  editing either file back. Stories are CSF colocated with components
  (`*.stories.ts`); slots pass via `args.slots.default` (HTML string, component
  ref, or configured `{ component, props, slots }`); a second glob in
  `packages/ui/.storybook/main.ts` pulls in app screen stories from
  `apps/backoffice/src` (e.g. CreateOrgScreen, wrapped in the shared
  `ScreenFrame.astro` via a configured-component slot since decorators aren't
  supported yet).
  **Storybook serves an `.astro` component's client `<script>` WITHOUT
  stripping TypeScript** (found 2026-09-14): a type annotation
  (`function f(): void`), a generic (`querySelectorAll<HTMLElement>(…)`) or an
  `as` cast there is a syntax error in the browser: the story renders but its
  behaviour silently does nothing, and the only sign is a `pageerror`
  (`Unexpected token ':'`, or `"…".forEach is not a function` where a generic
  parsed as a comparison). The app's own build is happy either way, so this
  bites ONLY the component that gets a story. Write those scripts in plain JS
  and narrow with `instanceof` (`if (!(el instanceof HTMLElement)) return;`),
  which keeps `astro check` green too. Catch it by driving the story with
  playwright and listening for `pageerror`, never by looking at it.
  **A component script is also cached hard**: after editing one, Storybook
  keeps serving the old bundle (the URL carries `sbAstroReload=N`): `story.sh
  stop`, `rm -rf packages/ui/node_modules/.cache .vite`, `story.sh start`. **Storybook's own onboarding UI is turned off** in
  `packages/ui/.storybook/main.ts` (2026-08-31): `features.sidebarOnboardingChecklist`
  + `features.menuOnboardingChecklist` = false kill the "Getting started"
  checklist box at the top of the sidebar and its Guide menu entry, and
  `core.disableWhatsNewNotifications: true` kills the "Learn what's new in
  Storybook" popup bottom-left. These flags are undocumented in the release
  notes — the way to find such a switch is to grep the shipped manager bundle:
  `grep -o -E "FEATURES\?\.[A-Za-z]+" packages/ui/node_modules/storybook/dist/manager/runtime.js
  | sort -u` lists every manager-side feature flag (also `changeDetection`,
  `controls`, `interactions`, `viewport`), and `python3` + a regex window around
  a UI string finds the component that reads it. Verifying a change to Storybook's
  own chrome means shooting the MANAGER url, not a story iframe:
  `npx playwright screenshot --channel=chrome --viewport-size=1440,900
  --wait-for-timeout=7000 "http://localhost:$PORT/?path=/story/primitives-button--primary" out.png`.
  **Every form answers in place since 2026-09-08** (branch
  form-submission-feedback, spec `specs/concepts/answering-an-action.md`):
  `packages/ui/src/components/LiveForms.astro` is a script-only component
  included by BOTH backoffice layouts (`Shell.astro`, `PublicShell.astro`).
  On submit it marks the form `aria-busy`, swaps the button's text for its
  `busy` prop (`<Button busy="Lagrer …">`, fallback "Vent litt …", spinner
  from Button's `[aria-busy]` CSS), POSTs with fetch, follows the redirect,
  replaces `<main>` with the answer, `history.replaceState`s to the answer's
  URL, adopts any `<style>`/`<link rel=stylesheet>` the answer's head has
  that the page lacks (dev inlines `<style data-vite-dev-id>`, build inlines
  ONE `<style>` per page), and focuses the first `[role=alert]` /
  `[aria-invalid]` / hash target. It never re-sends on failure (a second
  refund or tier is worse than a missing confirmation); it shows
  `[data-form-failure]` (styled in base.css). Rules for NEW forms: (1) a
  successful action must 303 to the presentation with a flag the page reads
  (`?lagret=1`, `?testet=1`, `?refundert=<nok>&avtale=…`,
  `?arkivert=<name>`, `?godtatt=1`) so a reload is a plain GET; a rejected
  save answers 200 with the form open; (2) a form whose redirect leaves the
  origin (join `start`, min-side `fortsett` → Vipps) MUST carry
  `data-submit="native"` or fetch dies on CORS; (3) `data-confirm="…"` asks
  first (min-side's own confirm script is gone); (4) a page `<script>` that
  binds inside `<main>` must rebind on `document`'s `sm:page` event
  (OrgImageFields) or delegate to `document` (MemberCardFigure's share).
  (5) **a control's `name` may not shadow a form property** (fixed
  2026-09-10, branch fix-membership-price-down): a form exposes its controls
  as own properties by name, and those beat the built-in ones, so
  `<button name="action">` (the membership tier form: save + archive) made
  `form.action` be that button. LiveForms posted to
  `/o/<slug>/medlemskap/[object%20HTMLButtonElement]`, the `[tierId]` route
  found no such tier and 303'd to the list, and EVERY save on that screen
  (add, rename, raise or lower the price, archive) silently did nothing while
  looking like it worked, for weeks, with no error anywhere. Production logs
  named it in one line (`cloud-logs`, an odd POST path in `invocations`); the
  D1 row still holding the old price confirmed it (`verify-public-routes`
  d1.sh). LiveForms now reads `getAttribute("action"|"method")`, so any
  control name is safe, but prefer `handling` for the action field like the
  rest of the app does. `form.dataset`, `form.elements` and any other
  built-in are shadowable the same way.
  Proved with drive-page's scratch-route + slow-fetch recipes (see that
  skill); backoffice pages themselves can't be driven (no login).
  Screenshot loop: see `preview-screenshot` skill. Gotcha that
  motivated the package: Astro `<style>` in a layout is scoped, so styling
  slotted page content from `Shell.astro` silently does nothing — never style
  across the slot boundary; use the primitives.
- `specs/` — the product intent layer (problems → use cases → concepts). Entry: `specs/INDEX.md`.
- `.claude/hooks/` — Stop hooks: `spec-sync-stop.sh` (spec harness) + `close-gaps-stop.sh`.
- `CLAUDE.md` — auto-loaded agent instructions; the canonical "start here".

## Run / build / test
- `pnpm install` · `pnpm dev` · `pnpm build` · `pnpm test` (vitest) · `pnpm typecheck` · `pnpm lint` (Biome) · `pnpm format`.
- **What `pnpm test` proves, and what it does not.** All 182 tests live in
  `packages/` (core 62, db 40, qr 26, email 25, vipps 16, log 13);
  **`apps/backoffice` has NO test script and no tests at all**, and that is
  where the Worker, middleware, routes, webhook handler, cron and queue
  consumer live. A green `pnpm test` is a statement about the packages only:
  no route, auth gate, webhook delivery or cron run is covered by anything
  automated. Those are proven by hand instead, via `vipps-test-rig`,
  `verify-public-routes`, `drive-page` and `cloud-logs`, and nothing re-runs
  them on a change. Never report "tests pass" as evidence that a backoffice
  behaviour works (counted 2026-09-08). See `go-live-readiness.md`.
- **Never pipe a check into `head`/`tail` — you read the pager's exit code, not
  the check's.** `pnpm typecheck 2>&1 | tail -20` exits 0 while typecheck fails
  (cost a false "typecheck ✓" on 2026-08-27). Run
  `pnpm --filter <pkg> typecheck > /tmp/tc.log 2>&1; echo $?` and grep the log,
  or end the pipeline with `; echo exit=${PIPESTATUS[0]}`.
- **`astro check` typechecks `.stories.ts` too**, and nothing else does —
  `pnpm test` and `astro build` both pass with broken story types. After
  touching stories, run the backoffice `typecheck`, not just the build. Two
  traps there: `const [x] = FIXTURES` is `possibly undefined` (export named
  fixture consts instead of indexing an array), and a helper default
  `(warnings = [])` infers `never[]` — annotate it (`warnings: OrgWarning[] = []`).
- **Run `typecheck`/`test` from the REPO ROOT, not from `apps/backoffice`.**
  The app's own `pnpm typecheck` does not build the workspace packages, so in a
  freshly-installed worktree it drowns in ~126 bogus `ts(2307) Cannot find
  module '@stottemedlem/core' | '@stottemedlem/db' | '@stottemedlem/qr'` plus
  the `implicitly has an 'any' type` errors that follow from them — nothing is
  wrong with the code. Root `pnpm typecheck` runs it through turbo, which
  builds the packages' `.d.ts` first (14 tasks, seconds when cached) and
  reports 0 errors. Same for a single app: `pnpm --filter <pkg> typecheck` from
  the root (2026-09-01).
- **A fresh worktree has NO `node_modules`** (nothing is shared with the main
  checkout): `pnpm lint`/`typecheck`/`test` fail up front with `sh: biome:
  command not found` / `turbo: command not found`, which is a missing install,
  not a broken tree. Run `pnpm install` once per worktree first (~seconds, the
  store is shared).
- **A fresh worktree also has UNBUILT workspace packages** (no `packages/*/dist`),
  and `pnpm install` does not build them. The astro dev server then dies at
  first request with `Failed to resolve entry for package "@stottemedlem/core"`
  (dev-logs `start` reports only "exited before becoming ready"). Run
  `pnpm exec turbo run build --filter='./packages/*'` from the root once
  (2026-09-02). `render-card` and root `typecheck` build what they need via
  turbo themselves; the dev server does not. That build often answers in
  milliseconds with `>>> FULL TURBO` and log lines naming ANOTHER worktree's
  path (the turbo cache is shared): it still wrote `packages/*/dist` here, so
  trust it after one `ls packages/core/dist` rather than re-running with
  `--force` (2026-09-10).
  An app's OWN `pnpm build` does not either, and says it differently:
  `[vite] ✗ Build failed in 450ms` / `Rolldown failed to resolve import
  "@stottemedlem/core" from .../src/worker.ts`, which reads like a bad import
  in code you did not touch. Same cause, same one-line fix (2026-09-10).
- **A fresh worktree also has no `apps/backoffice/.dev.vars`, and `pnpm
  typecheck` fails because of it** — with six errors in files you did not
  touch (`Property 'VIPPS_CLIENT_ID' does not exist on type 'Env'`, same for
  `VIPPS_CLIENT_SECRET` / `VIPPS_SUBSCRIPTION_KEY` / `VIPPS_MSN` /
  `VIPPS_WEBHOOK_SECRET` / `WORKOS_API_KEY`). The `typecheck` script runs
  `wrangler types` first, and wrangler builds `Env` from wrangler.jsonc **plus
  `.dev.vars`**; secrets live only in the latter, so without it every
  `env.<SECRET>` read is an error. `cp apps/backoffice/.dev.vars.example
  apps/backoffice/.dev.vars` (gitignored) is enough to typecheck — the
  placeholder values never leave the type layer. Cost a "did I break this?"
  detour on 2026-08-31.
- **Dependency changes have three workspace-level rules** (`catalog:` shared
  versions, a 7-day `minimumReleaseAge` quarantine, blocked postinstall
  scripts) and one trap that reads as an unrelated types error: a filtered
  `pnpm --filter X update` leaves every OTHER package without `node_modules`.
  Read `dependencies.md` before any `pnpm add` / `pnpm update`.
- **Commit subjects are sentences about the product, not conventional-commit
  prefixes.** Read `git log --format=%s -20` before writing one. A product
  change states what is now true, in the present tense, from the reader's side:
  "A renewed card shows its new heart on the next look", "The organization's
  name breaks before it stretches the band", "The payment app never announced
  the renewal". Not `fix(db): ...`, not "Fix the card grace bug". A change to
  the agent tooling is prefixed with the skill it touches instead
  (`render-card: an unknown --set field is an error, not a silent no-op`), or
  `Skills:` when it is several. Split a product change and its tooling into two
  commits: that is why the log reads the way it does. The body says why the
  change was made and what it cost to find out. Standing intent still belongs
  in `specs/`, not here (see CLAUDE.md): the message explains one change, the
  spec holds what the product does.
- **The pre-push sequence, in order** (each of these has bitten someone):
  1. `bash .claude/skills/writing-rules/check-diff.sh HEAD~<n>` over YOUR
     commits, never against `origin/main` on a long-lived branch.
  2. `node .claude/skills/spec-lint/check.mjs` if any spec moved. A RENAME
     is the case it exists for: it also checks the `specs/…md` paths cited
     from code comments, skills and docs, which no other check in this repo
     reads and which a rename silently breaks.
  3. `node .claude/skills/verify-workflow/run-steps.mjs .github/workflows/ci.yml
     --force-turbo` before ANY push. It replays `pnpm install --frozen-lockfile`
     and `pnpm lint` over the WHOLE repo, which is what catches formatting in
     files no app typecheck covers. Verified 2026-09-08 to predict the runner
     exactly on a mixed skills + app + specs change (local green, CI green 42s).
- **The local `main` ref in a worktree is stale**, so `git log main..HEAD` lists
  commits that are already merged and makes a one-commit branch look like ten.
  Scope a branch/PR against `origin/main` (`git log --oneline origin/main..HEAD`)
  before writing the PR body.
- **A reused worktree's CODE can be behind `origin/main` too, and then the
  owner's words name a thing you cannot find.** On 2026-12-02 the owner said
  "when there's no background" about the promotional pictures. The see-through
  edition had merged to `main` twenty minutes earlier (PR #160) and this tree
  did not have it, so grep found no such option, the phrase was read loosely,
  and the rule was built for EVERY picture, then redone. Before the first edit
  of a task: `git fetch && git log --oneline HEAD..origin/main`, and rebase if
  it lists anything. When a request names a feature the code does not have,
  that list is the first place to look, before guessing what was meant.
- **Stacked PRs strand silently** (this cost the project PR #28, recovered as
  #29 on 2026-08-25). If PR B is based on branch A and A is merged to `main`
  *without deleting A*, B still targets the now-stale A: merging B lands it on
  a dead branch, `gh pr list` says MERGED, and nothing ever reaches main. The
  files simply are not there. **Delete the base branch when merging the lower
  PR** — that is what makes GitHub retarget the dependent one to `main`. To
  check for an already-stranded PR: `git ls-tree origin/main --name-only <path>`
  for a file the PR added, not the PR's own merged/unmerged status. **Second
  stranding variant (cost the kvittering fix a near-miss, 2026-08-27):
  commits pushed to a branch AFTER its PR merged go nowhere** — GitHub
  ignores them, `git push` still says success. In a long session, before
  pushing more work to the same branch, check `gh pr view --json state`; if
  MERGED, the push needs a NEW PR (same branch works — it diffs against
  main), and audit `git log origin/main..HEAD` for what's stranded.
- **Waiting for a PR's CI: `gh pr checks <n>` EXITS NON-ZERO while a check is
  still pending** (exit 8, 2026-09-10), so the obvious
  `until [ "$(gh pr checks <n> --json state --jq '.[0].state')" != "PENDING" ]`
  aborts on its first iteration and looks like the loop condition is wrong.
  Read the plain-text output instead, which prints `pending` / `pass` / `fail`
  in column 2. **But an EMPTY second column is the other way that loop lies**
  (hit 2026-09-10, one commit after the note above was written): straight after
  `gh pr create` the workflow has not been registered yet, so `gh pr checks`
  prints NOTHING, the substitution is empty, `"" != "pending"` is true, and the
  loop falls through on its first iteration reporting success on a run that has
  not started. Wait for a status that is both present and settled:

      while :; do s=$(gh pr checks <n> 2>/dev/null | awk 'NR==1{print $2}')
        [ -n "$s" ] && [ "$s" != "pending" ] && break; sleep 15; done
      gh pr checks <n>

  The repo's CI job is one check named `check` and takes about 50s (42s on
  PR #100).
- Single package: `pnpm turbo run <task> --filter=@stottemedlem/<name>`.
- **Running `turbo build` for the backoffice while its dev server is up
  breaks the dev server** (hit 2026-09-08): every page then 500s with
  `The file does not exist at ".../node_modules/.vite/deps_ssr/…" which is in
  the optimize deps directory` because the build rewrote Vite's dep cache.
  Nothing is wrong with the code: `devlog.sh stop` + `start` fixes it.
- **A green `pnpm test` does NOT prove the tests ran here** (hit 2026-08-27).
  The first `pnpm test` in a freshly-installed worktree reported `12 cached,
  12 total >>> FULL TURBO` in ~100ms and replayed cached stdout captured in
  OTHER worktrees — the log lines carried sibling worktree paths
  (`.../grateful-band/packages/vipps`, `.../petalite-sting/packages/qr`). Turbo
  keeps replay logs in per-package `.turbo/turbo-<task>.log` and restores task
  output by content hash; the hash does not include the worktree path, so
  identical sources replay across worktrees. (Observed directly; the exact
  sharing mechanism was not pinned down — deleting the `.turbo` dirs did not
  stop it.) **When you need real proof a task executed — before claiming tests
  pass, or when validating a CI change — add `--force`:**
  `pnpm turbo run test --force` (cold: 12 tasks, 119 tests, ~2.4s). `pnpm test
  -- --force` does NOT work; the `--` swallows the flag and turbo runs 0 tasks.
- Build-order gotcha: the apps consume `@stottemedlem/core` / `@stottemedlem/qr`
  from their built `dist/`, so an app build needs those packages built first.
  `pnpm --filter @stottemedlem/marketing run build` alone fails with
  `Rolldown failed to resolve import "@stottemedlem/core"` — it bypasses Turbo's
  dependency graph. Use `pnpm turbo run build --filter=@stottemedlem/marketing`
  (Turbo builds deps first) or build the packages before the app. `astro preview`
  serves `dist/` live, so the visual loop is: turbo build → preview → screenshot.
  **This bites a PACKAGE's own unit tests too, not just app builds** (hit
  2026-08-31): `cd packages/db && npx vitest run` dies with `Failed to resolve
  entry for package "@stottemedlem/core"` — `packages/db` imports core, and a
  fresh worktree has no `packages/core/dist/`. It reads like a broken test file
  and is a missing build. Never reach for a bare `npx vitest` to iterate on one
  package; `pnpm turbo run test --filter=@stottemedlem/db --force` is the same
  speed (~1.6s) and builds core first. (`--force` for the reason below: turbo
  replays cached output across worktrees.)
- Conventions: ESM everywhere; never use the `any` type; use `ast-grep` for structural search.
- **A client `<script>` in an `.astro` component is typechecked under the DOM
  tsconfig, and two things bite there** (both hit 2026-08-31 writing the member
  card's share button, and both are invisible to `pnpm test`/`build` —
  only `astro check` sees them): (1) `for (const el of
  document.querySelectorAll(...))` fails with ts(2488) "must have a
  `[Symbol.iterator]()`" — use `.forEach()`, and type the collection with
  `querySelectorAll<HTMLAnchorElement>(…)` so the element is not `Element`;
  (2) an unbalanced brace inside the script is reported as ts(1005) "')'
  expected" pointing at the `</script>` LINE, not at the actual mistake — read
  the block, don't trust the line number. Prove such a script actually works
  with the `drive-page` skill; nothing else in the repo executes it.
- Tooling gotchas: `astro check` emits false ts(6133) "declared but never read"
  *hints* for symbols used only after a frontmatter early-`return` (0 errors =
  still green — don't chase them). A NEW PACKAGE needs `.js` extensions on its
  own relative imports (`from "./types.js"`) — `tsconfig.base.json` uses
  node16 resolution, so extensionless ones fail the build with TS2835, and the
  knock-on is a wave of bogus TS7006 implicit-`any` errors from the types that
  failed to resolve. A new package with `"test": "vitest run"`
  and zero test files FAILS `pnpm test` — add a first test with the package.
  **`git stash` KILLS a running `astro dev` server** (hit 2026-08-20 while
  stashing to get a Biome baseline): swapping files under the daemon takes it
  down silently, and every later curl returns `000` — looks like a routing bug
  you just introduced, isn't. Restart via `devlog.sh start` and re-verify.
  **`pnpm lint` (Biome) is GREEN as of 2026-08-27 and is enforced in CI** — this
  REPLACES the long-standing "lint is red even on a clean tree" (true
  2026-08-12 → 2026-08-27). It exits 0 with **0 errors and several hundred warnings**
  (~296 on 2026-08-27, ~383 on 2026-08-31, ~550 on 2026-09-22: the count grows
  with every new `.astro` file and with every prop added to one, so treat it as
  noise, never as a regression, and never stash your work to compare counts
  against a clean-tree baseline):
  `biome check` fails on errors only, and the warnings are the known false
  positives — Biome parses only `.astro` frontmatter, so imports/props used
  solely in the template trip noUnusedImports/noUnusedVariables (Shell,
  PublicShell, CreateOrgScreen, …). **Never "fix" those by deleting the
  imports**, and don't add `--error-on-warnings`.
  **When `pnpm lint` DOES go red, don't grep its output for "error"** — the
  hundreds of warnings print the word too, and Biome truncates with
  "Diagnostics not shown: 363", so the real failures are usually not even in
  the output. Ask for them directly:
  `npx biome check --diagnostic-level=error .` prints only the errors, with
  the exact formatter diff. Then `npx biome check --write <paths>` fixes the
  safe ones (format + import order — the two that a hand-written import line
  or a new export in a test file will trip every time; both hit 2026-08-31).
  Run the pair after any edit, since `.claude/` is linted too. The 8 errors that used to
  make it red were cleared like this: 4 `noControlCharactersInRegex` in
  `packages/core/src/index.ts` were a FALSE POSITIVE — stripping control
  characters is what `normalizeMembershipTierDescription` is for — so they got
  a `// biome-ignore` with a reason, not a rewritten regex; the other 4 were
  formatting/import-order, fixed by `biome check --write` (safe fixes only,
  which is why it did not touch the `.astro` imports above). **Gotcha:** a
  `biome-ignore` comment must be a SINGLE line immediately above the node —
  continuing the reason onto further `//` lines silently breaks the
  suppression and the rule still fires.
  **Biome checks `.claude/` too, so a new SKILL SCRIPT can turn CI red** —
  `.claude/` is not gitignored and biome.json has no exclude for it (proved
  2026-08-27: dropping one sloppily-formatted `.mjs` under `.claude/skills/`
  flipped `pnpm lint` from 0 to 1; two of the eight original errors were
  exactly this, in `cloudlogs.mjs` and a script written that same session).
  After writing or editing anything under `.claude/skills/`, run
  `pnpm lint` — or just `npx biome check --write .claude/` — before pushing.
  **Reformatting a long-unformatted config is safe but noisy** (`wrangler.jsonc`
  was tab-indented → 496-line whitespace diff). Prove such a diff is
  semantics-preserving rather than eyeballing it: parse both revisions with
  comments stripped and deep-compare their JSON, and check the comment count
  survives (`grep -c '^\s*//'`).
- **Money strings hold an invisible NO-BREAK SPACE, so exact-match edits miss
  them** (hit 2026-09-09 rewriting a receipt subject line). `kr()` in
  `packages/email` is `nok.toLocaleString("nb-NO")` with the locale's narrow
  space replaced by U+00A0, and any test or fixture that pastes the *output*
  ("1 200 kr") carries that character in the source file. A `sed`/python
  replace typed with an ASCII space silently matches nothing, and the test
  then fails on a string that looks identical on screen. Match around the
  amount, or capture the separator out of the file (`re.search(r'1(.)200')`)
  rather than retyping it.
- **Brand attribution (rule, 2026-07-28):** every public-facing surface carries a
  subtle "støttemedlem.no" (ø in visible text, punycode in hrefs; admin-only
  backoffice screens exempt; bare QR images exempt — the card around them carries
  it, via `qrCardSvg`'s default `footer`). Spec: `specs/concepts/brand-attribution.md`.

## Deployment (as of 2026-07-07)
- **PRs now run checks** (`.github/workflows/ci.yml`, added 2026-08-27 — this
  REPLACES the long-standing "nothing runs on a pull request", true through PR
  #27). One `check` job on `pull_request` + `push: main` runs
  `pnpm turbo run test typecheck build` on ubuntu-latest with no secrets, so it
  works on forked PRs too. **Confirmed green on a real runner** (PR #43, run
  33067643844, 43s) — a workflow added *inside* a PR does run on that same PR,
  so a CI change proves itself. Cold run ~9s for 22 tasks locally.
  - **`main` is NOT branch-protected** (`gh api repos/.../branches/main/protection`
    → 404 "Branch not protected", checked 2026-08-27), so `check` is ADVISORY:
    a red PR is still mergeable and nothing blocks a merge. Making it a required
    status check is a repo setting, not a file — it has to be done via
    `gh api` / the dashboard, and has NOT been done.
  - **All three workflows pin actions that target Node 20**
    (`actions/checkout@v4`, `actions/setup-node@v4`, `pnpm/action-setup@v4`).
    Every run now carries a deprecation annotation — GitHub force-runs them on
    Node 24; it is a warning, not a failure. Kept at v4 so the new workflow
    matches the two deploy ones; bumping all three to v5 is a separate change.
  - **It seeds `.dev.vars` first** (`cp apps/backoffice/.dev.vars.example
    apps/backoffice/.dev.vars`). Without that the backoffice typecheck fails on
    a runner for exactly the reason it fails in a fresh worktree — `wrangler
    types` folds `.dev.vars` keys into `Env`, and the file is gitignored (see
    the `.dev.vars` note in the backoffice section). Placeholder values are
    enough for types and are useless as credentials.
  - **`lint` IS in CI** (added 2026-08-27, after fixing the 8 errors that had
    kept it out — see the `pnpm lint` note under Tooling gotchas). It runs
    AFTER test/typecheck/build on purpose: lint is ~50ms, but running it first
    would let a formatting nit mask a genuinely broken test.
  - Deploy still only happens on merge to `main`, and merging still applies
    remote D1 migrations (each deploy job runs `wrangler d1 migrations apply
    --remote` first), so merge is when schema changes land for real — keep them
    additive. CI does NOT cover anything needing a real remote: no deploys, no
    D1 migrations, no Vipps rig, no public-route checks.
- Marketing auto-deploys to Cloudflare Workers on push to `main` via
  `.github/workflows/deploy-marketing.yml` (build with turbo filter, then
  `pnpm --filter @stottemedlem/marketing run deploy` — `run` is mandatory, see
  stack-docs pnpm gotcha). Live on https://støttemedlem.no + www (Workers
  custom domains; punycode `xn--stttemedlem-hgb.no` — derive with
  `node -e "new URL(...)"`, never guess; zone id
  `95aa7289a9c15a7787106b8ab2583d67`). workers.dev serving is disabled by
  having routes. Repo secrets `CLOUDFLARE_ACCOUNT_ID` (account
  `9060f19fa0a38d810a96cda89572ce47`) and `CLOUDFLARE_API_TOKEN` are set.
  Token needs Account → Workers Scripts → Edit AND (because routes exist)
  Zone → Workers Routes → Edit on the støttemedlem.no zone — without the
  zone perm, deploy fails with `Authentication error [code: 10000]` on
  `/zones/.../workers/routes` (both perms granted; CI verified green
  end-to-end incl. domain sync, 2026-07-07). Editing a token's permissions
  keeps its value — no secret rotation needed.
- Public contact address: `hei@støttemedlem.no` (shown on the marketing site;
  in `mailto:` links always use the punycode form
  `mailto:hei@xn--stttemedlem-hgb.no` — a raw ø in the href breaks some email
  clients).
- Gotcha: the local `wrangler login` OAuth token has no `api_tokens` scope, so
  a CI API token cannot be minted from the CLI — only via the dashboard
  (dash.cloudflare.com/profile/api-tokens).
- Backoffice auto-deploys on push to `main` via
  `.github/workflows/deploy-backoffice.yml` (added 2026-07-08): a `staging` job
  then a `production` job (`needs: staging`), so main ships to both. Since
  2026-08-18 each job applies remote D1 migrations BEFORE its deploy
  (`wrangler d1 migrations apply DB --remote [--env staging]` — the --env
  split-brain from stack-docs applies; wrangler auto-confirms when
  non-interactive; keep migrations additive so the still-running old code
  stays compatible). If the migration step 401s in CI, the API token lacks
  Account → D1 → Edit — add it in the dashboard (token value survives
  permission edits). Env is chosen
  at BUILD time (`CLOUDFLARE_ENV=staging` for the staging job; default for prod) —
  the deploy step is a plain `wrangler deploy`; `cancel-in-progress: false` so a
  running staging→prod deploy isn't interrupted. Uses the same repo secrets as
  marketing (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`). **Both jobs will
  fail until each env is provisioned:** real D1/KV/Queue ids pasted into
  `wrangler.jsonc` (still placeholder zeros), prod `WORKOS_CLIENT_ID` filled, and
  the `WORKOS_API_KEY`/`WORKOS_COOKIE_PASSWORD` secrets set per env
  (`wrangler secret put … [--env staging]`). turbo.json declares `CLOUDFLARE_ENV`
  as a build cache input so a staging build can't restore a cached prod `dist/`.
  **Status 2026-08-12: both backoffice envs ARE deployed** (manually, from a
  local wrangler OAuth session — `stottemedlem-backoffice` at
  `app.xn--stttemedlem-hgb.no`, `-staging` at `staging.app.…`; real D1/KV/Queue
  ids in wrangler.jsonc, remote migrations applied, SESSION KV declared
  explicitly). **CI deploy-on-merge is GREEN again** (PR #14 run, 2026-08-12):
  the old auth-error-10000 failure was wrangler auto-provisioning KV with
  placeholder ids — with explicit ids the token's permissions suffice. Manual
  deploy when needed: `CLOUDFLARE_ENV=<env> turbo build` then `wrangler deploy`
  from apps/backoffice. Account has Workers Paid (Queues work). **Prod config is
  now COMPLETE (re-verified 2026-09-08), replacing the "Still unset on prod:
  WorkOS client id var + secrets" note that was true 2026-08-12:** both
  `WORKOS_CLIENT_ID` vars are filled in `wrangler.jsonc`, and production holds
  `WORKOS_API_KEY`, `WORKOS_COOKIE_PASSWORD`, `RESEND_API_KEY`, `SENTRY_DSN`,
  `SENTRY_AUTH_TOKEN` (staging the same minus the last). Check it rather than
  trusting this line: `cd apps/backoffice && npx wrangler secret list [--env
  staging]` prints the deployed Worker's secret NAMES (never values), the only
  way to tell a set secret from a missing one without a deploy. Vipps keys are
  per-org in WorkOS Vault since 2026-08-18, not Worker secrets, so they never
  appear in that list. Org-media R2 buckets
  (`stottemedlem-media`, `-staging`) ARE provisioned and migration 0002 applied
  remotely on both envs (2026-08-12). Two wrangler gotchas found provisioning
  them: (1) **`wrangler r2 bucket create` AUTO-EDITS wrangler.jsonc** — appends
  a snake_case binding entry to the top-level env and reformats the file to
  tabs; a later `git add -A` swept these into PR #18 (cleaned up in PR #19) —
  after any `wrangler <resource> create`, diff wrangler.jsonc before
  committing. (2) `wrangler deploy` VALIDATES r2_buckets bindings against the
  R2 API, so the CI deploy token needs Account → Workers R2 Storage → Edit
  (dashboard-only edit; token value survives) — without it deploy fails with
  the familiar `Authentication error [code: 10000]`, this time on
  `/r2/buckets/...` (pending user action as of 2026-08-12, deploy red until
  then). Fresh custom domains take
  minutes for DNS/TLS to propagate — curl exit 6/35 right after deploy is
  propagation (possibly negative-cached locally: verify via `dig @1.1.1.1`
  before suspecting the deploy).

**Vipps research gotcha:** for ground truth on Vipps MobilePay API capabilities, fetch
the OpenAPI specs (`developer.vippsmobilepay.com/redocusaurus/<api>-swagger-id.yaml`,
rendered at `/api/<name>/`) — marketing and help-center pages omit hard limits (e.g.
the Donations `Schedule.interval` enum is `[MONTHLY]` only, found nowhere in prose).
**Method that works (2026-08-27): `curl` the yaml to a file and grep it, and `curl` the
doc page + strip tags rather than WebFetch it.** WebFetch summarizes with a small model
and DROPS things — asked about refunds it answered "no information available" for a page
that had none, while the yaml (`recurring-swagger-id.yaml`, 128 KB, 200 OK) carried the
whole `RefundChargeV3` + `RefundRequest` contract, and grepping the guide's stripped HTML
produced the exact quotes (365-day refund window, rate limits) that the summary missed.
Hard rules and exact wording live in the yaml and in the guide's own tables — go there.

## Index

**This table conflicts on almost every rebase** — every branch appends to or
edits a row here, so two branches touching the skills layer collide by
construction. Resolve by keeping BOTH sides' row edits (a row each side changed
differently is usually two independent facts, not a contest), never by taking
one side wholesale. And mind the direction: in a REBASE `<<<<<<< HEAD` is
*origin/main*, and `>>>>>>> <sha>` is *your* commit being replayed — the
opposite way round from a merge, which is how a newer upstream row gets thrown
away by mistake (nearly did, 2026-08-31, rebasing onto the one-card PR).

| doc | covers |
|-----|--------|
| (canonical) `CLAUDE.md` | the mandatory spec harness + start-here loop |
| (canonical) `specs/process.md` | the spec-driven loop in full + enforcement |
| (canonical) `specs/INDEX.md` | high-level product map / spec registry |
| (canonical) `README.md` | monorepo layout, commands, toolchain |
| go-live-readiness.md | **the one answer to "how is testing standing, are we ready for live testing?"**: the green checks and what they do NOT prove (all 182 tests are in `packages/`, `apps/backoffice` has zero), the provisioned state of both deployed envs, the rehearsed-vs-open ledger with which gaps are production-only, and a re-check command under every line so the next run re-verifies instead of trusting the date |
| auth-boundaries.md | **the map a security review starts from** (verified 2026-09-11, open items re-checked 2026-09-25): the three callers (WorkOS session cookie, member capability tokens, Vipps HMAC), the middleware public allowlist + the worker's public-page cache rule (200 and no set-cookie, served to everyone, so a join page must never render visitor-dependent content), `requireOrgAccess` as the one org authorization, CSRF = Astro 7 `security.checkOrigin` default (curl POSTs need an `Origin:` header), the SQL layer is Drizzle-only (grep `sql.raw` / `prepare(` and stop), which db helpers are org-scoped vs id-only, the open items (login CSRF, receipt-by-agreement-id and the Vipps token cache key fixed 2026-09-25), the `origin/HEAD` fix the built-in `/security-review` needs in a worktree clone, **and what reaches Sentry**: `@sentry/cloudflare` attaches POST bodies + full URLs to events BY DEFAULT (worker.ts now disables body capture and runs `redactAlert` from `@stottemedlem/log`; a `redacted` tag on an event means the SDK started attaching again), and why a production 500 can never carry a stack (Astro 7 rethrows, adapter has no catch) |
| commit-and-pr-voice.md | **read before writing any commit message or PR body**: the subject is a declarative sentence about what is true of the product now (never `Add`/`Fix`/`feat:`), the body is prose not bullets and is expected to name what the change COST, and non-product work takes a scope prefix (`Skills:`, `render-card:`) |
| stop-hooks.md | how the two Stop hooks compose + how to test a hook locally. **Write `specs/**` with the Write/Edit tool, never a bash heredoc/python:** the spec hook only reads Edit/Write/MultiEdit/NotebookEdit calls out of the transcript, so Bash-written specs are invisible and it blocks the stop claiming you reconciled nothing — the default outcome in bypass-permissions mode, and it costs a turn every time (hit again 2026-08-27) |
| dependencies.md | pnpm workspace policy — `catalog:` centralised versions; the 7-day `minimumReleaseAge` supply-chain quarantine (why `pnpm update --latest` silently lands below npm's latest, and why `minimumReleaseAgeExclude` is the wrong fix); `onlyBuiltDependencies`; **the filtered-update trap** — `pnpm --filter X update` strands every OTHER package's `node_modules` and surfaces as a bogus `TS2304: Cannot find name 'crypto'`; re-lock check before pushing |
| qr-codes.md | @stottemedlem/qr package split, the /bli-medlem/[slug]/qr embed contract + its former /api/qr address, the back office's shown card, the front-page card preview (marketing), qrcode-lib gotchas, apex routing, how much of a code a logo may cover (the heart in the middle) |
| (canonical) `docs/research/pii-in-admin-urls-and-phone-masking.md` | precedent research (2026-08-28) behind the ACCEPTED search-term-in-URL open question: search-in-URL is the industry norm (Stripe/Zendesk ship it as a feature), no GDPR enforcement on the pattern, no competitor masks admin-facing phone numbers, Vipps' masking = strangers-payment pattern; + the hardening options if revisited |
| phone-number-privacy.md | verified legal ground truth on masking/displaying member phone numbers: NO law requires masking (PCI DSS masks card PANs, nothing similar for phone); GDPR art. 5(1)(c)/25(2) analysis, why full display to org admins is within purpose, + the 2026-08-28 audit of every phone surface and the real gaps (search-in-URL, phone-as-title) |
| norwegian-receipt-law.md | verified legal ground truth for payment receipts: bokføringsforskriften § 5-1-6b (membership fees need only betalingsdokumentasjon with § 5-1-1 nr. 2–5 — no numbering, no PDF), mval § 3-13 VAT exemption, the rules that do NOT apply (kassasystem, § 5-2-9 file format, tax deduction), + how to curl Lovdata (WebFetch drops legal text) |
| member-data-legal.md | verified ground truth (2026-08-31) on **pulling more member data from Vipps than name/email/phone**: the two DIFFERENT scope lists (Userinfo API = our Recurring flow: name/email/phoneNumber/address/birthDate/nin; Login API adds gender/delegatedConsents) — there is NO `accountNumbers` scope and `nin` is "not available in Norway"; consent is ALL-OR-NOTHING (a denial fails the agreement, so extra scopes are a conversion risk, and granularity is only achievable by not asking); scopes outside the org's Vipps product plan are silently OMITTED, not an error; verbatim `personopplysningsloven` § 12 (fødselsnummer) + § 5 (age 13); org-as-controller/us-as-processor, art. 9 membership sensitivity, art. 13 join-page duty; + how to curl Lovdata law text and the Vipps docs' `.md` mirrors via llms.txt + **the 2026-08-31 audit, RAISED AND CLOSED the same day** (privacy notice, retention sweep, erasure path and the named collected set all shipped — product behaviour now in `specs/concepts/member-data.md` + `specs/use-cases/erase-member-data.md`; the databehandleravtale followed: a public `/databehandleravtale`, accepted via a REQUIRED never-pre-ticked checkbox on the create-org form (enforced server-side too), versioned by date, with the one pre-existing org BACKFILLED by migration `0014` at migration time rather than backdated — spec in `specs/concepts/data-processing-agreement.md`); + why an org-level `address` opt-in is a conversion switch, not a small flag (all-or-nothing consent makes address MANDATORY to join that org); + **the vendor-swap protocol (2026-09-22)**: every third party is NAMED in section 4 of the public databehandleravtale, so changing one means editing that page, bumping `DPA_VERSION` (which makes every org re-accept, by spec), and announcing BEFORE the change; outside the EEA is permitted only "på et gyldig overføringsgrunnlag", i.e. that vendor's own SCCs or DPF certification |
| (skill) `vipps-test-rig` | drive a REAL recurring subscription on apitest from the CLI (agreement → MT-app approval → charges → webhooks → stop) + the local receiver and tunnel; the sandbox-DNS gotcha when verifying a tunnel; **the rig cannot validate anything MEMBER-facing**: portal test users carry `test.generated@vippsmobilepay.com`, so receipts send successfully and reach nobody, and staging's Saturday renewal window gives a ~2-day (not ~30-day) in-app visibility lead; also: we send NO push, and Vipps announces NOTHING before a charge (settled 2026-09-08, research finding 14: its only charge notification is post-payment, opt-in per agreement, off by default; the 35-day Payments-tab listing is passive) |
| (skill) `verify-workflow` | `node .claude/skills/verify-workflow/run-steps.mjs <workflow.yml> [job] --force-turbo` — run a GitHub Actions job's `run:` steps locally in a scrubbed, runner-like env; proves a CI change before pushing. Skips `uses:` steps and any step with a `${{ }}` expression (that guard is what stops it firing a real deploy / `--remote` D1 migration) |
| (skill) `verify-qr` | decode a generated QR PNG (file or URL) + assert payload — real scan-level proof; `--shrink` additionally measures how SMALL the whole drawing may be and still decode, which is the before/after number for any change to a QR's payload or the artwork round it |
| (skill) `render-card` | `node .claude/skills/render-card/render.mjs --raster` — draw the member card + the org QR card from real `@stottemedlem/qr` with NO server/D1/auth, rasterize through the SHIPPED resvg + embedded-Fraunces path, and emit a browser-vs-resvg contact sheet. The only way to see what a shared PNG / og:image / receipt attachment really looks like: resvg applies no variable font axes, so its text is bolder AND WIDER than any browser preview |
| (skill) `verify-public-routes` | + `d1.sh "<SQL>" [local\|staging\|production]` — read D1 rows as JSON, now including the DEPLOYED databases (SELECT-only off local; ask staging what shapes it really holds before trusting a fixture) (the member-registry tables incl.); assert the public join pages over real HTTP (status, `/org/*` 301s, `x-sm-cache` miss→hit, brand attribution) + `seed.sh`, the tier-aware local D1 seed; **+ the erasure/retention recipe** (POST `handling=slett` to min-side with an Origin header, read the row back to prove name/email/phone/`vipps_sub`/`card_token` are NULL while the payment rows survive, and drive the nightly sweep via the cron endpoint) — plus the two D1-write traps: NEVER `2>/dev/null` a wrangler write (a rejected batch reads as a failing feature) and shift `period_year` rather than assigning one (UNIQUE on member_id+period_year); **+ `trace-member.sh <id\|card token\|manage token\|URL\|agr_…\|chr-…\|phone\|email> [target]`**: one member's agreements + charges + notices as a single timeline, and the "captured with NO receipt notice" check that answers *did they pay, and were they told?* (a charge REFUNDED before the sweep is the benign cause: the owed-receipt query takes only `status='CHARGED'`) |
| (skill) `render-email` | `node .claude/skills/render-email/render.mjs <notice> [--set k=v] [--png out.png]`: render a member notice (receipt join/renewal/no-card/bare-org, fee change up/down) from the real `@stottemedlem/email` source with NO dev server, D1, Resend or send: prints the envelope (subject, reply-to, attachment list) + the text/plain body and shoots the HTML body to a PNG. Runs the `.ts` sources through Node's built-in type stripping, so it needs no `pnpm install`. An email has TWO bodies and mail clients show either, so read both; `vitest` proves a string is present but never that a subject reads badly in an inbox list or that two blocks of copy compete |
| (canonical) `docs/architecture/overview.md` | proposed architecture: 2 deployables (Astro static marketing + one Astro-SSR Worker for backoffice/API/webhooks/cron/queues), D1 as system of record, WorkOS org-gated admin, Vipps Login for members, 11-step scaffolding plan |
| (skill) `stack-docs` | verified platform gotchas: Astro CF adapter custom worker entry, WorkOS SDK on Workers (including the user-management surface behind the administrators screen, and how to grep the SDK's flattened `.d.mts` for the rest) |
| (skill) `workos-context` | `node .claude/skills/workos-context/workos.mjs admins\|invites\|user\|orgs\|raw` reads the AUTHORITY on back-office access: who may act for an organization, their sign-in state, and the invitations still pending. Read-only by design (an invite emails a real person, so sending stays in the product). Needs `WORKOS_API_KEY` from the user, and a key is per WorkOS ENVIRONMENT, so a 404 can mean "wrong environment" rather than "no such org" |
| (skill) `writing-rules` | `bash .claude/skills/writing-rules/check-diff.sh [--staged|<ref>]` asserts the hard authoring rules over the lines THIS session added (never an em-dash), across specs, docs, skills and code comments. Diff-scoped because the repo's existing prose is full of em-dashes; **includes untracked files** (a new file is invisible to `git diff` and is the writing most likely to break the rule), and downgrades a modified line whose old version already had one. `pnpm lint` never looks at prose, and biome already covers the no-`any` rule |
| (skill) `spec-lint` | `node .claude/skills/spec-lint/check.mjs`: validates spec links + INDEX registration after any specs/ edit, PLUS every `specs/…md` path cited from outside specs/ (code comments, skills, docs), which is the half a rename breaks and nothing else looks at |
| (skill) `preview-screenshot` | headless-Chrome screenshot of any local URL → Read the PNG; the visual validation loop for UI work. **shot.sh waits for NOTHING**, so a Storybook story shot with it is a blank PNG; stories need `npx playwright screenshot … --wait-for-timeout=6000` (corrected 2026-09-11; the skill had claimed shot.sh passed `--virtual-time-budget`, and it does not) |
| (skill) `drive-page` | `node .claude/skills/drive-page/drive.mjs <url> click=… assert=…` — CLICK a real page and assert what happens, incl. `--stub` for browser APIs a headless run lacks (`navigator.share`, clipboard). The only loop that executes an `.astro` client `<script>`; the screenshot loop's behavioural twin |
| (skill) `dev-logs` | `bash .claude/skills/dev-logs/devlog.sh start\|tail\|grep` — read the dev server's stdout (console.log/error, request lines, SSR stack traces) via `astro dev --background` + `.astro/dev.log`; foreground `pnpm dev` output is unreadable to agents |
| (skill) `cloud-logs` | search the DEPLOYED backoffice Workers' stored logs (staging + prod, 7-day retention) via `node .claude/skills/cloud-logs/cloudlogs.mjs` — search/filter/count/invocations over the Cloudflare observability query API (needs the dashboard-minted read token in `~/.config/stottemedlem/cloudflare-logs-token`; wrangler OAuth can't do it) + `wrangler tail` for live; errors also in Sentry (~90 d) via the Sentry MCP |
| (canonical) `docs/vipps-local-recurring-test.md` | runbook for rehearsing a real recurring subscription on apitest from the CLI: prerequisites (test keys, MT app + test users, cloudflared), the tunnel and why it's needed, the lifecycle commands, what to look for at each step, cleanup, troubleshooting |
| (canonical) `docs/research/vipps-recurring-payments.md` | verified Vipps Recurring API v3 research (yearly agreements, tiers via LEGACY pricing PATCH, 10 webhook events, local DB as system of record, NO onboarding/retention rules); **§13 = refunds** (endpoint + required amount/description/Idempotency-Key, 204 not the charge, 365-day window, refund≠cancel, refund does NOT stop the agreement, portal refunds still webhook us, `PARTIALLY_REFUNDED` arrives unasked, "Refund is not possible" = single-settlement sales unit, 5/min rate limit); Appendix A rules out Vipps Donasjoner definitively (monthly-only enum, no API amount control) — read before any payment work; not yet fed into `specs/` |
| (canonical) `docs/vipps-portal-walkthrough/README.md` | IN-PROGRESS (started 2026-07-28) recorded click-through of portal.vippsmobilepay.com with user-supplied screenshots (→ `images/`) — verifies onboarding checklist open question 6 and collects MSN + test API keys; session log is empty until the first screenshot lands — continue the recording there, one numbered entry per screen |
| (canonical) `docs/vipps-org-onboarding.md` | iterable checklist of what an org must do to get Vipps live — baseline assumes an EXISTING standard Vipps business account; steps = add Faste betalinger to the agreement, approval, then org pastes its own MSN + API keys (DECIDED 2026-07-28: no Vipps platform-partner model to begin with) — in two forms: detailed post-org-creation instructions + 3-step marketing-site headlines — the source for future onboarding UI/marketing copy; not yet fed into `specs/` |
