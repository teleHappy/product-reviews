---
description: "Implementation tasks for Product Reviews"
---

# Tasks: Product Reviews

**Input** — [Implementation plan](plan.md), [feature specification](spec.md), [research](research.md), [data model](data-model.md), [UI contract](contracts/reviews-dialog.md), and [validation quickstart](quickstart.md).

**Tests** — The specification requires automated coverage of critical review behavior. Write each test group first and verify why it fails before implementing the behavior.

## Task Format

Each checkbox has a sequential task ID and repository-relative file paths. `[P]` marks tasks that can run together once their shared prerequisites are complete. `[US1]`, `[US2]`, and `[US3]` identify the user story.

## Phase 1: Setup (Shared Infrastructure)

Prepare the toolchain and wire the existing page to React.

- [X] T001 Obtain and record human review of the React/Vite setup, validated client-side data boundary, and host-to-dialog interface in `specs/001-product-reviews/plan.md`.
- [X] T002 Select Node 24 LTS, define the React 19 runtime and planned development packages in `package.json`, lock compatible versions in `package-lock.json`, and add the quickstart's dev, preview, typecheck, lint, test:unit, test:e2e, and build scripts.
- [X] T003 [P] Configure strict TypeScript for application, configuration, and test files in `tsconfig.json`. Set up Vite's React plugin and limit Vitest discovery to unit tests in `vite.config.ts`.
- [X] T004 [P] Configure ESLint with `typescript-eslint` for application and test files in `eslint.config.js`.
- [X] T005 [P] Configure Chromium, Firefox, and WebKit projects with a managed Vite server in `playwright.config.ts`. Install the browser engines and ignore generated Playwright reports and test results in `.gitignore`.
- [X] T006 Replace the starter placeholder, Tailwind CDN script, and legacy JavaScript entry in `index.html` with the React mount and `src/main.tsx` entry. Add the host shell in `src/App.tsx`, preserve challenge attribution, and confirm the dev server loads the shell.

**Checkpoint** — The architecture review is recorded, the toolchain installs, and the starter page renders through React.

## Phase 2: Foundational (Blocking Prerequisites)

Create the typed fixture boundary shared by all three stories.

- [X] T007 Write fixture validation tests in `tests/unit/review-data.test.ts` for the supplied catalog, duplicate IDs, missing references, invalid dates and rating values, and normalization of optional avatar and body fields.
- [X] T008 Validate and normalize `data/products.json`, `data/users.json`, and `data/product-reviews.json` once at startup in `src/reviews/review-data.ts`, with typed lookup and validation results. Implement the canonical fields [Product.id](data-model.md#fixture-boundary), [Product.name](data-model.md#fixture-boundary), [Reviewer.id](data-model.md#fixture-boundary), [Reviewer.name](data-model.md#fixture-boundary), [Reviewer.avatarUrl](data-model.md#fixture-boundary), [Review.sourceIndex](data-model.md#fixture-boundary), [Review.productId](data-model.md#fixture-boundary), [Review.reviewerId](data-model.md#fixture-boundary), [Review.rating](data-model.md#fixture-boundary), [Review.content](data-model.md#fixture-boundary), and [Review.calendarDate](data-model.md#fixture-boundary).

**Checkpoint** — Boundary tests pass and story code can use the normalized catalog.

## Phase 3: User Story 1 — Read a product's reviews (Priority: P1, MVP)

**Goal** — Let shoppers open the current product's accessible reviews dialog, read its rating summary and first batch, and dismiss the dialog.

**Independent test** — Open Voyager Hoodie and verify 4.1 from 62 reviews, the rating bands, newest-first order, initials, and dates. Open City Quilted Jacket and verify the zero-review state. Check 10 initial reviews at 375 and 768 px, 12 at 1440 px, and focus restoration after closing.

### Tests for User Story 1

- [X] T009 [P] [US1] Write unit tests for product scoping, same-date source order, date formatting, initials, aggregate rounding, and first-batch sizing in `tests/unit/review-summary.test.ts`.
- [X] T010 [P] [US1] Write dialog contract and browser tests in `tests/e2e/reviews-reading.spec.ts` for populated and product-empty fixtures, initial counts, image load and fallback, reading order, Escape and close focus restoration, and axe scans. Use controlled avatar responses in the suite.

### Implementation for User Story 1

- [X] T011 [US1] Derive the ordered product reviews, date and initials display values, product-wide [reviewCount](data-model.md#summary-and-visible-result), [averageRating](data-model.md#summary-and-visible-result), [bands](data-model.md#summary-and-visible-result), and first [batchSize](data-model.md#summary-and-visible-result) in `src/reviews/review-model.ts`.
- [X] T012 [P] [US1] Render the aggregate rating, total, and rating-band labels and proportions in `src/reviews/RatingSummary.tsx`, with accessible numeric values and the disabled presentation for the zero-review product.
- [X] T013 [P] [US1] Render ordered review entries and the product-empty illustration in `src/reviews/ReviewList.tsx`. Use source identity for list keys, show written text when present, and fall back to initials on missing or failed avatars.
- [X] T014 [US1] Implement the named native dialog, focus on open, dismissal, focus restoration, and the responsive first batch in `src/reviews/ReviewsDialog.tsx`. Wire the product selector, initial Voyager selection, accessible unavailable-data state, and “View reviews” action in `src/App.tsx`.
- [X] T015 [US1] Style the overlay, review cards, summary, and product-empty state in `src/reviews/reviews.css`. Match the reference widths and the 1024 px layout threshold, preserve reading order, and keep content and focus visible on narrow screens.

**Checkpoint** — US1 stands on its own as a review-reading MVP. Its unit and browser tests pass.

## Phase 4: User Story 2 — Filter by rating (Priority: P2)

**Goal** — Let shoppers apply, replace, and clear one rating filter while keeping the product summary visible.

**Independent test** — On Voyager Hoodie, select Excellent, switch to Good, then select Poor to see no matching reviews. Clear the filter and verify the first unfiltered batch, unchanged summary, and focus returned to the previously selected band.

### Tests for User Story 2

- [X] T016 [P] [US2] Write unit tests for exact rating matching, preserved source order, the unfiltered view, and zero matches in `tests/unit/review-filter.test.ts`.
- [X] T017 [P] [US2] Write browser tests for single selection, reselection, replacement, clearing, unchanged summary values, and zero-match versus zero-product behavior in `tests/e2e/reviews-filtering.spec.ts`. Cover keyboard selection, clear-button focus, status updates, and the filtered-empty axe scan.

### Implementation for User Story 2

- [X] T018 [P] [US2] Derive [matchingReviews](data-model.md#summary-and-visible-result) from ordered reviews and the optional active rating in `src/reviews/review-model.ts`. Keep the summary calculation tied to the complete product review set.
- [X] T019 [P] [US2] Add native rating radios, controlled selection, accessible band names, and the conditional “Clear filter” action in `src/reviews/RatingSummary.tsx`. Make the entire band row selectable and disable the group for an empty product.
- [X] T020 [US2] Wire the rating [session transitions](data-model.md#session-state-transitions), first-batch reset, result scroll reset, persistent status messages, and focus after clearing in `src/reviews/ReviewsDialog.tsx`. Render the distinct filtered-empty message in `src/reviews/ReviewList.tsx`.
- [X] T021 [US2] Style the rating rows and clear action in `src/reviews/reviews.css`, with distinguishable normal, hover, focus, disabled, and selected states and a selected indicator beyond color.

**Checkpoint** — Users can filter and clear the initial list in one action each. The filtering tests pass with the reading tests.

## Phase 5: User Story 3 — See more reviews (Priority: P3)

**Goal** — Reveal additional matching reviews in place with accurate counts and predictable focus.

**Independent test** — Expand Voyager Hoodie at desktop and narrow widths, verify the final two-review batch, and check the exact-batch, five-remaining, and one-remaining cases. Resize before and after expansion and verify that selecting or clearing a filter resets an expanded list.

### Tests for User Story 3

- [X] T022 [P] [US3] Write unit tests for visible and remaining counts, batch limits, and singular and plural labels in `tests/unit/review-pagination.test.ts`. Cover exact batches and expansion retained across a resize.
- [X] T023 [P] [US3] Write pagination contract tests in `tests/e2e/reviews-pagination.spec.ts` for ordered append, final-batch focus and announcements, breakpoint changes, and reset on filter changes, clearing, product changes, and reopening. Use controlled desktop data with 17 and 13 reviews via `tests/e2e/fixtures/review-batches.html` and `tests/e2e/fixtures/review-batches.tsx` to exercise the five- and one-review buttons.

### Implementation for User Story 3

- [X] T024 [US3] Extend the list derivation in `src/reviews/review-model.ts` with [visibleCount](data-model.md#summary-and-visible-result), [nextCount](data-model.md#summary-and-visible-result), and a label that matches the number revealed by the next activation.
- [X] T025 [US3] Implement the expanded-count [session transitions](data-model.md#session-state-transitions) and conditional “Show more” action in `src/reviews/ReviewsDialog.tsx`. Preserve revealed reviews on resize, reset expansion on the contracted transitions, announce appends, and restore focus when pagination disappears. Add the focus targets in `src/reviews/ReviewList.tsx`.
- [X] T026 [US3] Style the pagination action in `src/reviews/reviews.css` with visible hover and focus states. Verify the last review and action remain reachable at all three reference widths.

**Checkpoint** — All matching reviews can be reached in order. The pagination suite passes for filtered and unfiltered lists.

## Phase 6: Polish and Cross-Cutting Verification

- [X] T027 Run the typecheck, lint, Vitest, Playwright, and production build scripts from `package.json` on the same revision. Record the commands and results in `specs/001-product-reviews/verification.md`.
- [ ] T028 Run installed Chrome, Firefox, and Safari acceptance checks and compare all nine [design references](../../designs/) using `specs/001-product-reviews/quickstart.md`. Record versions, widths, results, and any fixes verified in `specs/001-product-reviews/verification.md`.
- [ ] T029 Run the manual WCAG 2.2 AA checks in `specs/001-product-reviews/quickstart.md`, including keyboard focus, screen-reader announcements, 320 px reflow, 200% text resize, contrast, and target size. Record results and resolve accessibility failures before marking the feature complete in `specs/001-product-reviews/verification.md`.
- [X] T030 Record the disposition of the optional performance target from `specs/001-product-reviews/spec.md` in `specs/001-product-reviews/verification.md`. If measured, record the mobile setup and median time to a readable initial list across five comparable runs.

## Dependencies and Execution Order

### Phase Dependencies

`Architecture review (T001) → Setup (T002–T006) → Fixture boundary (T007–T008) → US1 → US2 → US3 → Required verification (T027–T029)`

- Setup starts with the human review recorded in the plan. T003–T005 follow package setup and can run together before the page is wired.
- The fixture boundary must pass its unit tests before US1 derives the summary and renders reviews.
- The browser test groups for later stories can be drafted after setup using the UI contract. Run their red checks against the preceding working increment before implementing each story.
- Run the required final checks after all three stories. If verification causes code changes, rerun affected checks and record completion evidence for the final revision.

### User Story Dependencies

| Story | Integration prerequisite | Independent verification |
| --- | --- | --- |
| US1 | Shared toolchain and validated catalog | Open populated and empty products and verify summary, rows, layout, and focus. |
| US2 | US1 dialog and summary | Apply, replace, and clear a rating in the initial list. The US3 suite verifies the same operations after an append. |
| US3 | US1 list and US2 filter integration | Reveal batches at either width class and verify label, order, focus, and expansion resets. |

### Within Each User Story

Write the story's unit and browser tests, verify a meaningful failing result, implement the model and UI, then rerun verification before the next increment. US1, US2, and US3 share `src/reviews/ReviewsDialog.tsx`, so integrate changes to that file in story order.

## Parallel Examples

- **US1** — Draft T009 and T010 together. After T011 defines the model, build the summary in T012 and list in T013 concurrently.
- **US2** — Draft T016 and T017 together. After the red checks, implement exact rating matching in T018 and the radio controls in T019 concurrently.
- **US3** — Draft T022 and T023 together. Integrate the pagination model in T024 before implementing the expanded dialog state in T025.

## Implementation Strategy

### MVP First (User Story 1 Only)

Complete the review gate, setup, foundation, and US1. Validate Voyager Hoodie and City Quilted Jacket against the initial reading scenarios. This increment demonstrates the accessible dialog, summary, first batch, and product-empty state.

### Incremental Delivery

Add US2 once the reading increment passes. Add US3 once filter selection and clearing pass. Run the complete browser, visual, accessibility, and quality checks before marking the feature complete.

### Parallel Team Strategy

Parallelize the setup configuration tasks and the marked story-local tasks after their prerequisites. Coordinate changes to shared dialog state and CSS at each story checkpoint.

## Notes

- The supplied fixtures and designs are the acceptance inputs. Use controlled browser fixtures for pagination counts and avatar failures.
- Record evidence for the revision being marked complete. The optional performance measurement is tracked separately from the required checks.
