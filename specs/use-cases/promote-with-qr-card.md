# Use case: Promote membership with a QR code card

**Status:** Draft
**Solves:** [Problem: Collecting annual support is manual and leaky](../problems/collecting-annual-support.md)

## Goal
An organization turns its [join page](../concepts/join-page.md)
into something physical and visual: a QR code card it can print, hand out and
put on external websites, and around it a set of **promotional material** in
the shapes its community actually looks at (a wall, a feed, a story, a
newsletter, a big screen, its own website). Supporters standing in front of a
poster or browsing the organization's own site can then join in seconds.

## Actors
- **Organization administrator** — obtains the card and puts it where the
  community will see it.
- **Supporter** — scans the code or clicks the embedded card.
- **Prospective organization** — sees on the marketing site what the card looks
  like before signing up.

## Behaviour
1. For any organization, the product produces a ready-made **QR code card**: a
   presentable card showing the organization's public name, an invitation to
   become a supporting member, a QR code, and a subtle
   [brand attribution](../concepts/brand-attribution.md) ("støttemedlem.no")
   at the bottom. (For now the card carries just the QR code and this framing;
   richer content may come later.) The name on the card is the
   [organization's](../concepts/organization.md) own, as it is registered here:
   it is printed and hung on a wall, so it is never guessed from the address
   and never something a stranger can put there. An address naming no
   organization we hold gets no card at all, the way it gets no
   [join page](../concepts/join-page.md): a card whose code leads nowhere is
   worse than no card.
2. The card is **drawn in the product's own hand, and in no colour of its
   own**. It is set in the brand's one typeface, the same Fraunces the website
   and the [member card](../concepts/member-card.md) use, so an organization
   that prints it recognizes it as the thing it signed up for; and it is white,
   ink, and the red [heart](../concepts/brand-mark.md), and nothing else
   ([brand palette](../concepts/brand-palette.md)). The line over the
   organization's name was the product's green until 2026-09-10: this card
   exists to present ONE organization and hand a stranger a way in, and the
   product's own colour was a third voice on it. The heart is the only colour
   left, in the two places it appears: beside the wordmark at the bottom, and
   in the middle of the QR code. Both are drawn rather than typed, because the
   card is printed and rasterized where no emoji font exists. The typeface
   travels inside the card for the same reason: it is looked at as a picture,
   on a wall or on somebody else's website, where nothing can be fetched.
3. The QR code encodes the organization's
   [join page](../concepts/join-page.md): scanning it with a phone
   opens **Vipps directly** — the supporter lands in the payment for that
   organization's [join flow](join-as-supporting-member.md) with no page in
   between, no typing, no searching.
4. The **back office shows the card itself**, in a place of its own called
   **Materiell** ([back office](../concepts/back-office.md)). The card is a
   thing an organization prints and hangs up, and an address on its own says
   nothing about what will come out of the printer, so the administrator sees
   the very picture the product serves. It stood on the front page until
   2026-12-02, and moved when it became one of many.
5. The administrator can **download** the card, and the QR code alone, as image
   files suitable for both print and web, from where the card is shown. Every
   picture comes as a PNG, which goes almost anywhere, and as an SVG, which a
   print shop wants and which stays sharp at any size. Both the card and the
   code are offered because they are different jobs: the whole card is what gets
   printed and hung up, and the plain code is what goes into a poster, a
   newsletter or a programme the organization lays out itself. **The plain code
   is the same code the card carries**, heart and all
   ([brand mark](../concepts/brand-mark.md)), in every format it is offered in:
   an organization that puts the downloaded code in its newsletter and the card
   on the noticeboard has put out one thing twice, not two things that happen
   to lead to the same place.
6. An external website (typically the organization's own site) can **embed** the
   card by referencing a stable image address — no code beyond a copy-paste
   snippet. Because the address is stable and the card is generated fresh on
   request, embedded cards stay current without the website doing anything.
   The card's address sits **beneath the organization's
   [join page](../concepts/join-page.md)**, on the same public origin: it is an
   address a person reads, pastes into a website and puts on printed material,
   so it belongs with the page it points at rather than off in a technical
   corner of its own. The address the back office shows an administrator is the
   address that answers, with no session, from anywhere. Like the page's own
   address, it may move only if the former one keeps leading to it.
7. Around the card the product offers **more promotional material**, all on
   Materiell, all ready without any setup, all carrying the organization's own
   name and the same code:
   - a **poster** (A4) for the noticeboard, the door or the programme;
   - a square **post** and an upright **story** for social media. The story
     leaves its lower part free, which is where a link is placed;
   - a wide **banner** for a website, a newsletter or an event page;
   - a **big-screen slide** to project in the interval or show on a screen in
     the room;
   - a small **button** for the organization's own website, which carries no
     code and no name: it is pressed, not scanned, and it stands on a page
     that already says whose it is.

   The poster and the slide also spell the join page's address out, for the
   person in the room without a camera at hand. All of them are drawn in the
   same hand as the card (step 2): one typeface, ink, and the heart as the
   only colour, so whatever an organization puts out reads as one thing. Each
   carries the [brand attribution](../concepts/brand-attribution.md).
8. Every picture exists in a **light and a dark edition**. The light one is
   what gets printed; the dark one is for a dark website, a dark feed or a
   dimmed room. The dark edition is the same picture turned over, the ink as
   the ground and the page's cream as the words
   ([brand palette](../concepts/brand-palette.md)). **The code itself is never
   turned over**: a phone expects a dark code on a light ground, so on a dark
   picture the code keeps a white tile of its own. For the same reason the
   plain QR code has one edition only. The administrator chooses the edition
   once for the whole screen, and what is shown, downloaded and offered as
   paste-in code all follow it.
   Each edition can also be had **without its background**: the same words,
   code and heart, see-through everywhere else. That is for laying a picture
   on something the organization already has, such as its own website's
   colour, a photograph or a slide, where a background of ours stands as a
   box that matches nothing behind it. The light edition is then for a light
   backdrop and the dark one for a dark backdrop. Without a background the
   code keeps a white tile in both editions, because nobody here knows what
   it will lie on, and the frame round a picture goes with its background.
   **Every word is then black on the light edition and white on the dark
   one**, the small print included. The softer browns and the cream are
   chosen against a background of ours; on a colour or a photograph of
   somebody else's they are the first words to wash out, and a warm tone
   there is a tint that matches nothing. Size still tells the organization's
   name from the small print.
   With a background is the usual choice, and the right one for print and for
   a feed, which shows a see-through picture on a colour of its own choosing.
   It is chosen once for the whole screen, like the edition.
9. Beside the pictures with a code there are **pictures without a code**,
   made from the organization's own **banner photo and logo** (its
   [visual identity](../concepts/organization.md)). They are for the web: a
   website, a newsletter or a feed, where a person taps a link instead of
   scanning, and a code would only take room. Each carries the photo, the
   logo, the organization's name, the invitation "Bli støttemedlem" beside the
   heart, and the [brand attribution](../concepts/brand-attribution.md). They
   come in two looks:
   - **the photo over the whole picture**, darkened behind the words so they
     read on any photo;
   - **like the top of the join page**: the photo as a band, the logo in a
     circle on its edge, and the name and the invitation on white below, so
     the picture looks like the page a person lands on.

   Each look comes **wide, square and tall** (a website or link preview, a
   feed post, a story). The photo keeps the part the administrator chose for
   the join page's header in view, and the logo is shown whole, as on the join
   page. Both are carried inside the picture, which is why these come as PNG
   only: an SVG would carry the whole photo, many times the size. They have no
   light or dark edition and no choice of background: the photo is their
   ground. An organization without a photo gets a plain ink ground instead,
   and without a logo the heart takes the logo's place, so the pictures are
   whole from the first day; Materiell says what is missing and links to where
   it is uploaded. A photo or logo in a format the pictures cannot carry
   (WebP) counts as missing, and Materiell says so.
10. The administrator gets **words to copy** as well as pictures: the join
   page's address, a post for social media, a paragraph for a newsletter or an
   e-mail, a short text message, and a few lines to say out loud from a stage.
   They are written in the organization's own voice, carry its name and its
   address, and promise only what the product does: a yearly amount, paid with
   Vipps, that the member can stop whenever they want. They are a starting
   point; the organization is told it may rewrite them. Copying is one press,
   answered in the button
   ([answering an action](../concepts/answering-an-action.md)).
11. For the organization's own website there is **paste-in code** for the
    button and for the card, each a picture that leads to the join page, and
    for each look of the pictures without a code. Those are wide on a big
    screen and square on a phone, where a wide picture would be a thin strip,
    and they fit the column they are pasted into. Like the card, every pasted
    picture stays current by itself: a new photo, logo or name shows on the
    organization's website without pasting anything again.
12. The **marketing front page** showcases this: it shows a live preview of a
   ready-made card so a prospective organization sees what it gets before signing
   up. The preview is illustrative — its QR code points back at the marketing
   site itself — and carries no download or embed tooling; those belong to the
   organization's real card once it has signed up.

## Acceptance criteria
- [ ] Every organization with a join page can get its QR code card
      without any extra setup.
- [ ] Scanning the QR code on a phone lands the supporter directly in Vipps,
      paying that organization's annual fee — with no intermediate page of ours.
- [ ] The organization sees its own card in the back office, under Materiell,
      without asking for it and without opening an address to find out what it
      looks like. The same holds for every other picture there.
- [ ] Every picture can be downloaded as PNG and as SVG, in a light and a dark
      edition, each with and without its background; the plain QR code in
      the light one with its background only.
- [ ] A picture without a background has nothing of ours behind its words: on
      the organization's own dark or coloured page no box shows round it.
- [ ] On a picture without a background every word is black (light edition)
      or white (dark edition). No word is set in a shade in between. A picture
      with its background keeps its softer tones for the small print.
- [ ] The code on every picture, in both editions, with and without a
      background, scans. This is measured on
      the rasterized picture, not judged by eye.
- [ ] No picture cuts the organization's name: a long name is set smaller or on
      more lines.
- [ ] The pictures without a code carry the organization's banner photo, its
      logo whole, its name, the invitation with the heart and the
      attribution, in a wide, a square and a tall shape, in both looks.
- [ ] Without a photo or a logo, every picture without a code is still whole:
      no blank hole where the photo or the logo would be.
- [ ] Each ready-made text carries the organization's name and its join
      address, and can be copied with one press.
- [ ] The paste-in code follows the chosen edition and leads to the join page.
- [ ] Every pasted picture is named for a person who cannot see it: a screen
      reader says "Bli støttemedlem i" and the organization's name, which is
      also where the link goes. The name is the one the organization had when
      the code was copied; the picture itself follows a later change, the
      words read aloud do not until the code is pasted again.
- [ ] The pasted pictures without a code show the wide shape on a computer and
      the square one on a phone, and never run wider than the page.
- [ ] The card and the plain QR code can be downloaded as images usable in print
      and on the web, from where the card is shown.
- [ ] The card carries the organization's own name, and an address that names no
      organization produces no card.
- [ ] The card, and every other picture, carries no colour but the heart, and
      reads in the product's own typeface wherever it is shown: in the back office, embedded on a club's
      website, and on paper.
- [ ] The code still scans, with the heart on it, off a printed card held up to
      a phone. This is measured rather than eyeballed, and a change that makes
      the heart bigger is measured again before it ships.
- [ ] The downloaded plain code looks like the code on the card, in both the
      picture formats it is offered in.
- [ ] A copy-paste snippet lets an external website embed the card; the embedded
      card keeps working and stays current without re-embedding.
- [ ] The card address the back office shows an administrator serves the card
      on every environment, production included.
- [ ] The marketing front page shows a preview of the card so prospective
      organizations can see what they get before signing up.

## Out of scope
- Customizing a picture's look (colors, layout, words) beyond the
  organization's name, photo and logo, the choice of light or dark, and of
  having a background or not.
- The organization's own logo or photograph on the pictures WITH a code. Only
  the pictures without a code carry them.
- Choosing a different photo for the pictures than the join page's banner.
- Printing, ordering print, or a print-ready PDF with bleed and crop marks.
- Posting to social media on the organization's behalf, or sending the texts:
  the organization uses its own channels.
- Cards for anything other than the join page (e.g. renewal-specific or
  campaign-specific codes).
- Tracking/analytics on scans and embeds.

## Related
- [Concept: Join page](../concepts/join-page.md)
- [Concept: Organization](../concepts/organization.md)
- [Concept: Back office](../concepts/back-office.md) - Materiell, the place
  where the card and the rest are shown
- [Concept: Brand palette](../concepts/brand-palette.md) - the card is the
  palette minus the green
- [Concept: Brand mark](../concepts/brand-mark.md) - the heart on it is drawn,
  not typed
- [Use case: Set up a supporting membership](set-up-supporting-membership.md)
- [Use case: Join as a supporting member](join-as-supporting-member.md)
- [Use case: Earn hearts and recruit new members](earn-hearts-and-recruit.md) —
  the *member's* personal referral QR code; this card is the *organization's*
  own, unattributed QR code. Same scan-to-join behaviour, different owner.
