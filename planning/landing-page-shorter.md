# Shorter landing page: 11 sections → 8

## Context

Follows up on the landing-page review (6 Landing Page Mistakes that Kill Signups) and hero PR #136. The page has **11 sections**. Four of them say the same thing (Features, Stats, Feature Highlights, Sports Grid). No section names the problem the product solves, and most descriptions lead with mechanism ("a full CRM: response rate analytics…") rather than outcome. Goal: a shorter page that names the pain, leads with outcomes, and reaches the signup CTA sooner.

Out of scope, per Chris: testimonials (wait for real users) and a founding-period end date (staying fluid).

## New section order

| # | Section | Change |
|---|---|---|
| 1 | Hero | Unchanged (handled in #136) |
| 2 | **The problem** (new `ProblemSection.vue`) | 3 short pain cards, then a one-line turn to the product |
| 3 | Features (`#features`) | Same 6 cards with **outcome-first descriptions**. Absorbs Stats (the numbers are already in the cards), the best of Feature Highlights, and the 19-sport chips |
| 4 | How it works (`#how-it-works`) | Unchanged |
| 5 | Built for athletes and families | Unchanged (family sharing is the differentiator) |
| 6 | App showcase | Keep (real screenshots are the proof we have). Fix the "fit scores" slide copy, which contradicts the FAQ |
| 7 | FAQ (`#faq`) | Unchanged |
| 8 | Closing CTA + footer | Unchanged |

**Deleted:** `StatsSection.vue`, `FeatureHighlightsSection.vue`, `SportsGridSection.vue` (sport list moves into Features).

### Draft copy for the problem section (for Chris to edit)

Heading: **"Recruiting is a second job nobody trained you for"**
- **It's scattered.** Schools in a spreadsheet, coach emails in three inboxes, deadlines on the fridge.
- **The rules change by sport and month.** When a coach can contact your athlete depends on the NCAA calendar for that sport and division.
- **The alternative is expensive.** Recruiting services can charge thousands of dollars for organizing that a family can do themselves.

Turn: "The Recruiting Compass puts all of it in one place, for the whole family."

These avoid made-up statistics. The "thousands of dollars" line is a general market claim; keep it only if you're comfortable with it.

### Features: outcome-first rewrite (pattern)

Lead with what the family gets; keep the specific numbers as proof. Example:
- Before: "Track every coach you're talking to with a full CRM: response rate analytics, days since last contact…"
- After: "See which coaches are engaging and which need a nudge — with response rates, days since last contact, and follow-up reminders for every coach."

The same pattern applies to all 6 cards. Two Feature Highlights items fold in:
- **Public profile** goes into the performance-metrics card ("…and share it on your public profile, and see when coaches view it").
- **Action items** go into the roadmap card.

Push notifications, analytics dashboard, "works on web and iOS" and accessibility are dropped from the page. App Showcase already covers web + iOS, and the FAQ covers the rest.

The sport chips sit as a compact row at the end of the Features section under "Built for 19 sports, each with its own calendar, metrics, and NCAA rules." The canonical list moves from `SportsGridSection.vue` and keeps its order and the comment pointing to `data/faqs.ts`.

### App showcase fix

`"Search, filter, and manage your school list with fit scores, division filters, and status tracking."` contradicts the FAQ "Why don't you show an Athletic Fit or Opportunity Fit score?". New copy: "Search, filter, and manage your school list by division and recruiting status."

## Files

- `pages/index.vue`: new section order and imports
- `components/sections/ProblemSection.vue`: **new**, same layout and Tailwind conventions as the sibling sections; icons from `~/components/landing-icons`
- `components/sections/FeaturesSection.vue`: descriptions rewritten, sport chips added
- `components/sections/AppShowcaseSection.vue`: one slide description
- Delete: `StatsSection.vue`, `FeatureHighlightsSection.vue`, `SportsGridSection.vue`
- `tests/launchCopy.spec.ts`: point the "canonical 19 sports" test at `FeaturesSection.vue`; replace the stats test (its section is gone)
- `planning/landing-page-shorter.md`: this plan, saved per Chris's planning rule

Branch `feat/landing-shorter-page` off `origin/main` in a worktree under `.claude/worktrees/`. It's independent of #136 except possibly `launchCopy.spec.ts` hunks; rebase after #136 merges.

## Tests first (RED → GREEN)

Add to `tests/launchCopy.spec.ts`:
1. `pages/index.vue` renders sections in the planned order (regex the template tags) and no longer references Stats, FeatureHighlights or SportsGrid.
2. The problem section exists and sits between Hero and Features.
3. No landing copy claims a fit score: scan section files for `fit score` (case-insensitive), to guard against drift from the FAQ.
4. Features contains all 19 sports (moved test).

## Verification

- `npx vitest run`, `npm run type-check`, `npm run lint`, `npm run generate`
- Serve `.output/public`; Playwright screenshots at 390×844 and 1440×900 of each section; compare page height before and after (expect roughly 30–40% shorter)
- Footer anchors `#features`, `#how-it-works` and `#faq` still scroll to the right place
- FAQ JSON-LD unchanged (`tests/faqJsonLd.spec.ts`)
- Draft PR, then a `pr-review-toolkit:code-reviewer` pass before marking ready

## Unresolved questions

1. **Problem-section copy:** keep the "recruiting services can charge thousands" line, or soften/drop it?
2. **Dropped items:** OK to remove push notifications, the analytics dashboard and WCAG/accessibility from the page entirely? Accessibility could move to a one-line FAQ answer instead.
3. **Keep How it works?** It overlaps somewhat with Features. Cutting it would make 7 sections, but it's the "how easy is this" answer, so I lean toward keeping it.

## Outcome (2026-11-30)

Measured page height against `origin/main` (local static builds, excluding #136 hero changes): mobile 390px 14,367 → 11,660px (−19%), desktop 1440px 10,055 → 8,749px (−13%). Less than the 30–40% estimate: the new problem section adds ~930px on mobile. Unresolved questions went with the defaults (keep the "thousands of dollars" line, drop the minor highlights, keep How it works).
