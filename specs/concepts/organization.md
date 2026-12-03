# Concept: Organization

**Status:** Draft

## Definition
An **organization** is the entity that uses støttemedlem to gather supporting
members — for example a marching band, choir, sports team, or community group. It
is the B2B side of the product: it onboards, configures its supporting
membership, and owns the resulting member list.

## Why it exists
The organization is the customer and the unit of tenancy: every
[membership](membership.md), [supporting member](supporting-member.md), and
[annual fee](annual-fee.md) belongs to exactly one organization. The product
exists to serve the organization's single need — collecting and tracking annual
support.

## Rules & invariants
- An organization has a public-facing name that supporters recognize when joining.
- An organization has a **slug**: a unique, URL-safe identifier automatically
  derived from its name when the organization is created. The slug is
  **stable** — it never changes afterwards, even if the name does — because the
  the address built from it (the [join page](join-page.md)) ends up printed on
  posters and registered
  with payment providers.
- An organization has a **public profile** — organisasjonsnummer and contact
  information — shown on its [join page](join-page.md). The product
  requires these fields (payment-provider approval depends on them); an
  organization missing any of them is prompted to complete its profile in the
  back office.
- An organization may record its **own website**: the place that tells who it
  is and what it does, which its [join page](join-page.md) links on to. It is
  optional, because many of these organizations have no site of their own
  (which is why the product hosts a page for them), and the page simply leaves
  the link out. Only an ordinary web address is kept: an administrator writes
  it the way they would say it aloud, and anything that cannot be read as a
  website address is refused rather than stored, since a supporter is invited
  to follow it.
- An organization **asks its supporters for a postal address** unless it
  opts out, and the reason is shown to supporters before they join: a
  standard one, so that the member card can be posted, or the organization's
  own words in its place
  ([collect postal addresses](../use-cases/collect-postal-addresses.md),
  [member data](member-data.md)).
- An organization may add a **visual identity** — a logo and a banner image —
  shown on its [join page](join-page.md). Unlike the profile fields
  these are **optional**: the page simply omits what has not been uploaded.
  The same banner, logo and name open every screen of the
  [back office](back-office.md) (in a compact arrangement; the public pages
  show them as a full-width stage), so its administrators see the
  organization as its supporters do. They also make the
  [promotional pictures without a code](../use-cases/promote-with-qr-card.md).
- An administrator can edit the organization's details — name, public profile,
  and visual identity — in the back office at any time; the public pages
  reflect changes immediately. A name change never changes the slug.
- An organization sets exactly one current [annual fee](annual-fee.md).
- All supporting members and memberships belong to one organization; there is no
  sharing of members across organizations.
- An organization is administered by one or more [administrators](administrator.md)
  acting on its behalf; it is created by an administrator when they first
  [access the back office](../use-cases/access-the-back-office.md) without one.

## Relationships
- Has one public [join page](join-page.md), addressed by its slug.
- Has many [memberships](membership.md), one per supporting member per annual period.
- Has many [supporting members](supporting-member.md).
- Has one or more [administrators](administrator.md) who act on its behalf.
- Defines one [annual fee](annual-fee.md).

## Referenced by
- [Concept: Data processing agreement](data-processing-agreement.md) — what the
  organization accepts by signing up, about the register it is answerable for
- [Use case: Access the back office](../use-cases/access-the-back-office.md)
- [Use case: Set up a supporting membership](../use-cases/set-up-supporting-membership.md)
- [Use case: Curate the member list](../use-cases/curate-member-list.md)
- [Concept: Administrator](administrator.md)
- [Problem: Collecting annual support](../problems/collecting-annual-support.md)
