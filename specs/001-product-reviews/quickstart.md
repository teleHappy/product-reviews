# Quickstart: Product Reviews Validation

## Prerequisites

Use Node 24 LTS and npm. The workspace shell reported Node 18.19.0 during planning. The commands below apply once the implementation provides the package manifest, lockfile, and scripts listed in the [implementation plan](plan.md). Use a macOS workstation with current Chrome, Firefox, and Safari for installed-browser checks.

## Install and run

From the repository root, use the following setup if you manage Node with nvm.

```sh
nvm install 24
nvm use 24
node --version
npm ci
npx playwright install chromium firefox webkit
```

Start Vite for manual checks and open `http://127.0.0.1:5173`.

```sh
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

## Run the automated checks

From the repository root, run the following against the same revision. The Playwright configuration starts its own local test server.

```sh
npm run typecheck
npm run lint
npm run test:unit
npm run test:e2e
npm run build
```

Unit tests cover fixture validation, optional fields, date and tie handling, summary rounding, and pagination math. The browser suite covers the review flow, keyboard transitions, responsive batches, and an accessibility scan of populated, filtered-empty, and product-empty states in each configured engine.

## Verify the acceptance scenarios

| Scenario | Steps and expected outcome |
| --- | --- |
| Populated reviews and summary | Open Voyager Hoodie at 1440 px. Verify 4.1 from 62 reviews and bands 39%, 35%, 19%, 6%, 0%. The first review is Lilia McKnight on May 26, 2024. Verify Natali Craig's “NC” and Darren Holmes's “DH”, five stars, March 8, 2024, and no written body. Confirm that UTC and a time zone west of UTC show the same date. |
| Filter, replace, and clear | Reveal another batch for Voyager. Select Excellent, reveal more in that band, then select Good. Each rating change starts at the first matching batch, and the summary remains at 62. Select Poor to get the filtered-empty state. Clear the filter to return to the unfiltered first batch. |
| Product with zero reviews | Dismiss the Voyager dialog, switch to City Quilted Jacket, and open reviews. Verify 0, five disabled 0% bands, “No reviews yet!”, and no list or pagination. Reopen Voyager to verify a fresh unfiltered session. |
| Paginate and resize | At 375 and 768 px, verify 10 initial entries. At 1440 px, verify 12. Resize an untouched dialog across 1023 and 1024 px, then repeat after revealing more. The untouched batch changes with width, and the expanded entries stay visible. On either width class, the full Voyager list ends with “Show 2 more reviews” and 62 distinct ordered rows. |
| Short, singular, and exact batches | Use test fixtures with 17 and 13 reviews at desktop width to verify that the last buttons read “Show 5 more reviews” and “Show 1 more review” and disappear after activation. At desktop width, Voyager's Average band has 12 reviews and no pagination control. At mobile width it has 10 shown and two remaining. |
| Visual review | Compare the Default, Full, and Empty references at 375, 768, and 1440 px. Scroll through the Full views to check the last card and pagination action. Check the selected, hover, focus, and disabled treatments, plus line wrapping at narrow widths. [Reference designs](../../designs/) |

## Browser and accessibility verification

- Repeat the critical flows in actual Chrome, Firefox, and Safari. Record browser versions, viewport widths, and results. Use the engine tests as additional regression coverage. [Playwright browser support](https://playwright.dev/docs/browsers)
- With the keyboard, open reviews, Tab and Shift+Tab through controls, change the rating using arrow keys, clear it, reveal the last batch, and dismiss with Escape. Check where focus goes after each control disappears. Repeat dismissal with the close button. [Dialog keyboard pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)
- With a screen reader such as VoiceOver in Safari, verify the dialog name, review ratings, selected band, empty-result and append announcements, and unambiguous focus after dismissal. Inspect text and non-text contrast, target sizes, and visible focus. Check reflow at 320 CSS px and text resize at 200%. Use the [UI contract](contracts/reviews-dialog.md) for expected focus and announcements. [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- If measuring the optional performance target, record the mobile viewport, browser, device, and connection. Measure from opening the dialog to a readable initial list in five comparable runs and report the median against one second.

Record the four quality-gate results, cross-browser acceptance, manual accessibility findings, and visual comparisons before marking the feature complete.
