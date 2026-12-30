# Changelog

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

Every change to cittadini.art gets a version number **vMAJOR.MINOR.PATCH** (for example v0.1.0).
The site footer shows the live version, every version is a git tag in this repo, and the publish
script refuses to put anything live unless it is a tagged, pushed version. See docs/VERSIONING.md.

- **PATCH** (v0.1.0 → v0.1.1): fixes, wording, prices, photos, adding or removing an artwork.
- **MINOR** (v0.1.1 → v0.2.0): a new page or feature (e.g. Buy buttons go live, newsletter sign-up).
- **MAJOR** (v0.x → v1.0.0): Misha approves the site as her official launch; later, a redesign or a change that breaks links.

## [Unreleased]

## [v0.7.28] - 2026-12-30
### Changed
- Black Wave: added to the Resonance series, before Tidal Frequency (Misha, 2026-12-30).

### Fixed
- Soon Comes Night: size corrected to 45 × 96 in (width × height); now listed as stretched canvas (Misha, 2026-12-30).

## [v0.7.27] - 2026-12-29
### Fixed
- Palm Trees I, Palm Trees II and Wave of Blue I: studio pickup links renewed at the $495 price, $540.79 with tax (Misha, 2026-12-29).

## [v0.7.26] - 2026-12-28
### Changed
- Palm Trees I, Palm Trees II and Wave of Blue I: price $500 → $495 (Misha, 2026-12-28).
- Subjective Topographies I & II, The Memory of Light, Almost Visible, Still Point, Where Waves Meet and The Space Between: added "On view with SLATE in Oakland, Jan 5 – Apr 5, 2027" (Misha, 2026-12-28).

## [v0.7.25] - 2026-12-28
### Added
- Bora and Nor'wester (Trade Winds) and Amplitude (Interference): added, marked as sold (Misha, 2026-12-28).

## [v0.7.24] - 2026-12-28
### Changed
- CV (PDF) replaced with the current resume, including the Prague gallery, the Art Squat interview and the 2027 SLATE show (Misha, 2026-12-28).
- About: added Gallery (Čermák Eisenkraft, Prague), Press (Art Squat Magazine, Issue 13) and the two 2026 Honorable Mentions; sales line now 2023–2026.
- Exhibitions: added SLATE Contemporary Off-Site, Oakland (Jan 5 – Apr 5, 2027).
- Cape Doctor and Khamsin (Trade Winds): marked as sold (Misha, 2026-12-28).

## [v0.7.23] - 2026-12-25
### Changed
- Fragment of a Wing (Fragments) and Etesian (Trade Winds): marked as sold (Misha, 2026-12-25).

## [v0.7.22] - 2026-12-25
### Changed
- Meridian and Daybreak (The Hours): marked as sold (Misha, 2026-12-25).

## [v0.7.21] - 2026-12-17
### Changed
- Kinetic Currents and Tidal Frequency: corrected size to 100 × 100 × 1 cm (39.4 × 39.4 × 0.4 in); depth was listed as 0.8 in (Misha, 2026-12-17).
- Stripe scripts (server tooling, no change to the site): a Buy or pickup link that a sync replaces now stays active until the site is republished; `npm run publish` switches the old link off only after the live page shows the new one (new `npm run stripe:retire`). Prevents a repeat of the 15 Dec outage, when replaced Buy buttons went dead before the new links were live.

## [v0.7.20] - 2026-12-15
### Fixed
- Buy buttons: new Stripe links (with California sales tax, as before) after a sync without tax had switched the old links off on 2026-12-15.

## [v0.7.19] - 2026-12-14
### Added
- Moonpull (Interference, 2026, 38 × 45 in, $3,500), in Prague; Enquire emails Tomáš Zapletal.

### Changed
- Prague paintings now name the gallery: "currently in Prague at Čermák Eisenkraft Gallery".

## [v0.7.18] - 2026-12-14
### Changed
- The 8 paintings now in Prague (Aperture of Becoming, Undertow, The Weight of Silence, Overtone, Deep Reverberation, Soft Undertow, Soft Vibration, Superposition): the Enquire button emails Tomáš Zapletal (tom@cermakeisenkraft.com), and the page says the painting is in Prague instead of offering Sausalito studio pickup. New optional artwork fields `location` and `enquiryEmail`; the Stripe sync never makes a Buy link for a work with `enquiryEmail`.
- Stripe scripts (server tooling, no change to the site): read the Stripe key from 1Password through op-misha when it is not in the environment. The key no longer lives in the server's .env file.

## [v0.7.17] - 2026-12-13
### Fixed
- Superposition: medium now includes collage (acrylic, ink, spray paint, collage on raw canvas).

## [v0.7.16] - 2026-11-30
### Fixed
- Superposition: corrected size to 60 × 53 in (W × H).

## [v0.7.15] - 2026-11-30
### Fixed
- Superposition: corrected size to 53 × 50 in (was 57 × 49 in).

## [v0.7.14] - 2026-11-29
### Added
- Six interior mockups on the *Superposition* page.

## [v0.7.13] - 2026-11-29
### Changed
- *Superposition* is now first in the Interference series.

## [v0.7.12] - 2026-11-29
### Added
- *Superposition* (Interference, 57 × 49 in, $7,500).

## [v0.7.11] - 2026-11-29
### Changed
- *The Space Between*: replaced the out-of-scale gallery and lobby mockups with two mockups showing the painting hung horizontally.

## [v0.7.10] - 2026-11-29
### Changed
- *The Space Between*: gallery and lobby mockups restored next to the four new ones (Misha's request).

## [v0.7.9] - 2026-11-29
### Added
- Four new true-to-scale interior mockups on *The Space Between* page.

## [v0.7.8] - 2026-11-29
### Removed
- Two out-of-scale room mockups from *The Space Between* (painting shown far larger than 38 × 45 in).

## [v0.7.7] - 2026-11-29
### Added
- Six interior mockups on the *Where Waves Meet* page.

## [v0.7.6] - 2026-11-29
### Added
- Five interior mockups on the *Soft Vibration* page.

## [v0.7.5] - 2026-11-29
### Changed
- Resonance series reordered to Misha's sequence (Soft Vibration first, The Wave last); *Soon Comes Night* added to Resonance.

## [v0.7.4] - 2026-11-27
### Added
- *Soft Vibration* (Resonance, 45 × 38 in, $3,500).

## [v0.7.3] - 2026-11-23
### Added
- *Standing Wave* (Resonance, 48 × 36 in, $3,500).

## [v0.7.2] - 2026-11-20
### Changed
- Blue Emergence marked as sold.

## [v0.7.1] - 2026-11-19
### Changed
- Search: richer schema.org Person + WebSite data on the home page (her other profiles as sameAs, alternate names, studio location, education) so search engines treat cittadini.art as Misha's official site.
- Search: IndexNow key file so new and changed pages can be pushed straight to Bing (and the engines that use its index).

## [v0.7.0] - 2026-11-17
- New Books page with the three *Wild Waves* coloring books and links to Amazon (simple edition shown with its new coral cover, bold & easy edition with its corrected cover); "Books" added to the menu.

## [v0.6.3] - 2026-11-15
- Sirocco marked sold (studio pickup sale, The Big Open, Nov 15); its buy links switched off.

## [v0.6.2] - 2026-11-15
- Mistral marked sold (studio pickup sale, The Big Open, Nov 15); its buy links switched off.

## [v0.6.1] - 2026-11-15
- Tide Remembers marked sold (The Big Open, Nov 15).

## [v0.6.0] - 2026-11-15
### Changed
- Artwork pages: one "Buy original" button. Clicking it offers "Ship it to me" or "I'll pick it up at the studio", replacing the two separate buy buttons.

## [v0.5.1] - 2026-11-14
- Fragment of a Bloom and Fragment of a Garden marked sold (The Big Open, Nov 14).

## [v0.5.0] - 2026-11-14
- Studio pickup checkout: every work sold online gets a second "Buy with studio pickup" button (no shipping, 9.25% California sales tax included, matching the studio labels). New script scripts/stripe/sync-pickup-links.mjs; it also switches off the other link when a work sells.

## [v0.4.7] - 2026-11-14
- Fragment of a Canyon marked sold (sold at The Big Open, Nov 14).

## [v0.4.6] - 2026-11-12
- Renamed What the Tide Remembers of Fire to Tide Remembers.

## [v0.4.5] - 2026-11-12
- Added What the Tide Remembers of Fire (Interference, 38 × 45 in, $3,500).
- Stripe scripts read STRIPE_API_KEY from ~/.openclaw/.env when it is not already set in the environment.
- CHANGELOG.md now uses Keep a Changelog headings ("## [vX.Y.Z] - YYYY-MM-DD"); release and version-check scripts updated to match.
## [v0.4.4] - 2026-11-12
- Buy buttons are live on the five available Fragments.

## [v0.4.3] - 2026-11-11
- Fragment of a Shell marked sold.

## [v0.4.2] - 2026-11-11
- Added the Fragments series (six 12 × 12 in works, $495, Buy buttons) and five new paintings: The Memory of Light, Deep Reverberation, Overtone, Silent Echo (Resonance) and Where Waves Meet (Interference).

## [v0.4.1] - 2026-11-05
- Renamed the fiber-optic series from Second Light to Secret Light.

## [v0.4.0] - 2026-11-02
- Buy buttons (Stripe) on works up to $1,500: US shipping $100 (up to $500) or $150 (up to $1,500) plus California sales tax at checkout. Larger paintings keep "Enquire".

## [v0.3.3] - 2026-11-02
- Moved one room photo from Summer Echo II to Summer Echo I, where it belongs.

## [v0.3.2] - 2026-11-02
- Room photos added for Subjective Topographies I & II and Kinetic Currents (Misha's own), plus room mockups for Warm Eclipse, The Space Between, Almost Visible and Aperture of Becoming.
- Misha's own room photos added for Summer Echo II and Soft Undertow.

## [v0.3.1] - 2026-11-02
- Add The Weight of Silence, Ember Frequency, Aperture of Becoming, and The Space Between to the artwork catalog.
- Misha's own interior photos added to the galleries of 12 paintings (Black Wave, Radiant Frequency, Where Light Gathers, Blue Emergence, Soft Undertow, Tidal Bloom, Still Point, The Weight of Silence, Ember Frequency, Deep Current, Undertow, Tidal Frequency).

## [v0.3.0] - 2026-11-01
- Artwork galleries: swipe between photos on phones, scroll with a trackpad, or use arrows, thumbnails and keyboard navigation; photo counters and reduced-motion support.

## [v0.2.11] - 2026-10-31
- About: Misha’s chosen portrait beside her biography, plus three studio and process photographs.
- Artwork pages: selectable photo galleries with captions distinguishing real photographs from interior mockups; reuse existing framed, studio and room images.

## [v0.2.10] - 2026-10-31
- Home: "Painting of the month" is now a caption right under the hero painting.

- Header: name is larger, with "Abstract painter, Sausalito, California" underneath on every page (removed from the home hero).

- Home page: removed the second "Misha Cittadini" under the hero painting (name stays in the header; kept for search engines only).

## [v0.2.9] - 2026-10-29
- Removed Soft Horizon I, Soft Horizon II, Wave of Blue and Orbital Resonance (Misha).

## [v0.2.8] - 2026-10-29
- Where Light Gathers: new unframed photos (unlit + lit).

## [v0.2.7] - 2026-10-29
- Works page: paintings grouped in the same order as the series (Resonance first, The Hours last).

## [v0.2.6] - 2026-10-29
- Exhibitions: AAU Spring Show 2026 now names the three works still on view at 601 Brannan St.

## [v0.2.5] - 2026-10-29
- Exhibitions: added The Big Open (Nov 2026) and NOSTALGIA at Mirus Gallery; Stockton (Haggin Museum) and David Sutherland Showroom now dated 2026 and listed at the top.

## [v0.2.4] - 2026-10-29
- Series in Misha's order everywhere: Resonance, Interference, Second Light, Trade Winds, Palm Trees, The Hours (Palm Trees back on the home page).

## [v0.2.3] - 2026-10-29
- Removed Commissions from the main menu (Misha).

## [v0.2.2] - 2026-10-29
- Neutral black and grey palette (no blue or orange accents).

## [v0.2.1] - 2026-10-29
- Home page: removed the Commissions button (Misha).

## [v0.2.0] - 2026-10-29
- New look: Fraunces + Instrument Sans fonts, indigo and flame-orange colours. Home page now shows a "Painting of the month" (set in src/data/hero.json) followed by a grid of five series (Resonance, Interference, Second Light, Trade Winds, The Hours; Palm Trees stays under All works). Added The Hours: ten 12 × 12 in works, $495 each, in hanging order. Artwork pages note free studio pickup; shipping quoted on enquiry. Cormorant Garamond for the name and headings; home page keeps the quiet layout (hero with name, series as text links, selected works).

## [v0.1.0] - 2026-10-29
- First versioned release of the site live at https://cittadini.art: 53 artworks, bio and statement, 22 exhibitions, CV, commissions.
- Stripe Payment Link sync, commission deposit/balance invoices and /thanks page (works show "Enquire" until Stripe keys exist).
- Version numbering: version shown in the footer, `npm run release`, and publish refuses untagged builds.
