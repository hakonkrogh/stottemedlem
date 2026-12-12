# Concept: Brand palette

**Status:** Active

## Definition
The product's colours, and what each one is allowed to mean. There are four:
a warm **cream** ground with a warm, near-black **ink** for text; one **moss
green** for everything a person can act on or has been told went right; the
**red** of the [heart](brand-mark.md); and a dark brick red for the one or two
actions that move money back or erase someone. Nothing else carries meaning.

## Why it exists
The product borrows its warmth from paper: the cream page, the torn receipt,
the card. Before this palette settled (2026-09-04) the product also had an
amber call to action, a gold label on the card and a green validity year, so
three warm colours competed with the heart, and the green belonged nowhere.
Giving each colour exactly one job makes the heart the only red thing a person
ever sees, and makes "the green thing" always mean *go* or *good*: the button
that joins, the confirmation that a payment went through. The card kept a
green validity year a little longer than the rest of that clean-up, and lost
it too, for the reason below.

## Rules & invariants
- **Red belongs to the heart.** The brand mark, the streak on the card, the
  hearts in a member list. No button, label, link or highlight is red.
- **One action colour, and it is moss green.** Primary buttons, links that do
  something, the focused field, the selected tier, the small role label on the
  receipt, the dot beside what a joining supporter pays today. It is the same green that says a payment succeeded or a membership
  is active, on purpose: acting and succeeding are the same colour.
- **The green stops at the cards.** Both of them: the
  [member card](member-card.md) and the organization's
  [QR card](../use-cases/promote-with-qr-card.md) are white, ink and the
  heart's red, and nothing else; the member card's footer sits on the
  palette's own cream, which is the ground the product already writes on, not
  a colour. Everywhere else the product is talking to
  someone, so its own colour belongs there; a card is the one kind of surface
  that presents other parties (a member and the organization they back, or an
  organization holding a way in open to a stranger), and a third voice on it
  is one too many. The member card carried a moss rule and a moss valid year
  for a while, the QR card a moss line over the organization's name; the
  year is ink now, and the member card's rule went altogether.
- **The organization's promotional pictures follow the cards' rule.** The
  poster, the feed pictures, the banner, the slide and the button
  ([Promote membership](../use-cases/promote-with-qr-card.md)) present one
  organization to a stranger, exactly as the QR card does, so they carry no
  green either: ground, ink and the heart.
- **The pictures without a code bring the organization's own colours, and
  add none of ours.** They are built from the organization's banner photo and
  logo, whatever colours those have. What we put on them is the same as on
  the cards: ink (as the darkening over the photo, a button, or a plain
  ground when there is no photo), the page's cream or white for the words,
  and the heart's red.
- **A dark edition is the same palette turned over, not a second palette.**
  The QR card and the promotional pictures each exist in a dark edition, for a
  dark website, a dark feed or a dimmed room. Its ground is the cards' own
  ink and its words are the page's own cream; nothing new is introduced, and
  the heart is the same red. The member card has no dark edition. **A QR code
  is never turned over**: on a dark picture it keeps a white tile of its own,
  because a phone reads a dark code on a light ground.
- **A picture may leave its ground out, and then it is only ink.** Both
  editions of the QR card and the promotional pictures can be had without
  their ground, to lie on a backdrop the organization chose itself. Nothing
  of ours is painted behind the words then, so a ground of ours never has to
  match a colour of theirs. The words are then black (the ink) on the light
  edition and white on the dark one, with no softer tone in between: those
  tones are chosen against a ground of ours and do not hold on somebody
  else's. The code always keeps its white tile.
- **A card is set in the brand's one typeface, and carries it.** Both cards
  are Fraunces, the same cut the website's headings use, so what a person is
  handed on paper reads as what they saw on the screen. Because a card is
  looked at as a picture, where no webfont loads, the face rides inside the
  drawing rather than being asked for by name. And the words never wait on the
  face: a picture is drawn once, so a card drawn before its typeface is ready
  is set in the nearest serif at hand and becomes Fraunces once the face is
  there. Words in the wrong serif for a moment, never a card with no words on
  it.
- **A card's heart is drawn, not typed.** A card is rasterized and printed
  with no colour-emoji font in reach, so the "❤️" the
  [brand mark](brand-mark.md) is elsewhere is a red shape here. Same mark,
  same red, on a surface that cannot spell it.
- **A notice is neither green nor red.** Something the organization should
  know or put right (Vipps not yet connected, a price change some members did
  not hear about, a member whose details were erased) is stated in ink on the
  cream ground with a hairline edge. Green would say it went right, red would
  say it failed; a notice says neither, it only asks for attention.
- **Danger is not the heart's red.** Refunding and erasing use a dark brick
  red that reads as a warning, clearly darker and duller than the heart, so a
  red heart never looks like a red button and a red button never looks like a
  heart.
- **Cream and ink are the product's own ground; the public pages stand on
  white.** The back office and the emails share the warm off-white and warm
  near-black, so a person who joined on a phone recognizes the receipt and
  the card as the same product. The public pages (the join page, the member's
  own page, the receipt, the terms and the privacy page) are white instead
  (decided 2026-09-21): there the product presents someone else, an
  organization to a stranger or a member to themselves, and its own paper
  colour is one more voice on a page whose colours should be the club's and
  the member's. Where the organization has a banner or a logo, its stage
  opens the page (the photograph darkening to near-black at its foot, or a
  plain ink ground for a logo alone) and the white page rises over it
  ([join page](join-page.md)); the photograph supplies the club's colours,
  and the product adds none. Objects lying on either ground, the member card
  and the receipt slip, are white with a hairline edge and a soft shadow; on the
  cream they lift off it, on the white the edge and the shadow alone hold
  them, and the member card's cream footer becomes the warmest thing on the
  page.
- **The organization's own colours come first.** The palette is deliberately
  quiet so any club's logo and name sit on top of it; the product's green
  never competes with a club's red or yellow.
- **Vipps is named, not coloured.** The words under the memberships on the join
  page say the membership is paid with Vipps, and the join button itself is the
  product's green. Vipps' own orange appears only where Vipps itself draws it.
- **The public site is the same palette on a dark ground.** The landing page
  opens on photographs over near-black; the button on it is the same moss, and
  the small chips beside it are pale cream rather than any second accent.

## Relationships
- The [brand mark](brand-mark.md) is the one red in the palette.
- [Brand attribution](brand-attribution.md) uses the ink and muted text of this
  palette, and the heart's red.
- The [member card](member-card.md) and the organization's
  [QR card](../use-cases/promote-with-qr-card.md) are drawn from this palette,
  minus the green: white, ink, and the red heart, and the member card's
  footer on the cream.
- The [payment receipt](payment-receipt.md) and the [join page](join-page.md)
  are the two places a member meets the palette first.

## Referenced by
- [Concept: Brand mark](brand-mark.md)
- [Concept: Member card](member-card.md)
- [Use case: Promote membership with a QR code card](../use-cases/promote-with-qr-card.md)
