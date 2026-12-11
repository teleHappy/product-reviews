# Research: Product Reviews

## Application and tooling

- **Decision** — Extend the existing single-page scaffold with React 19, strict TypeScript 6.0.x, Vite and its official React plugin, and plain CSS. Use Node 24 LTS and npm, lock a compatible toolchain at setup, and run `tsc --noEmit`, ESLint with `typescript-eslint`, and the Vite build separately. The current checkout's shell runs Node 18.19.0. [Node release status](https://nodejs.org/en/about/previous-releases) · [Vite setup](https://vite.dev/guide/) · [Vite React plugin](https://vite.dev/plugins/#vitejs-plugin-react) · [Vite TypeScript handling](https://vite.dev/guide/features.html#typescript) · [typescript-eslint compatibility](https://typescript-eslint.io/users/dependency-versions/)
- **Rationale** — The user requested React and TypeScript. Vite supplies development and production entry points for an existing static page. TypeScript 6.0.x falls within the documented `typescript-eslint` support range. Type checking stays explicit because Vite transpiles TypeScript. CSS grid and media queries cover the supplied layouts.
- **Alternatives considered** — A full-stack React framework would introduce a server and routing model where the feature only needs client-side state. The existing standalone script can host a demo, but building the UI directly in it would drop the requested typed React components.

## Fixture ingestion and ordering

- **Decision** — Statically import the [product](../../data/products.json), [reviewer](../../data/users.json), and [review](../../data/product-reviews.json) fixtures. Validate the fields used by the feature and cross-references once at the application boundary. Preserve source row position as a local identity and tie-breaker for reviews with equal dates. Normalize optional review text and avatars at that boundary.
- **Rationale** — The three fixtures contain 19 products, 91 reviewers, and 139 reviews in roughly 54 KiB before compression. Every review currently resolves to a product and reviewer. Review rows have no identifier. The only external requests needed by the reviews UI are for supplied avatar URLs, with initials available if an image cannot load.
- **Alternatives considered** — Fetching data from a new API would add a service and asynchronous failure modes to a supplied data set. Composite review identity would impose a uniqueness rule the supplied format does not guarantee.

## Summary and calendar dates

- **Decision** — Compute the product summary from all valid product ratings. Show a one-decimal mean for populated products and independently round band labels to whole percentages. Keep the unrounded proportions for the bars. Sort validated date-only strings newest first, then source position ascending. Format them in English using UTC to preserve the calendar day and retain the four-digit source year. [Date string format](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date#date_time_string_format) · [Intl.DateTimeFormat](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat)
- **Rationale** — For Voyager Hoodie, 252 stars across 62 reviews produce 4.1. The five band labels sum to 99% after rounding, matching the supplied design. Preserving source order within date ties makes every filtered and paginated view consistent.
- **Alternatives considered** — Redistributing rounded percentages to total 100% would change the required displayed values. Formatting a UTC-parsed date in the browser's local time zone can shift a recorded date to the previous day.

## Modal, filters, and accessible updates

- **Decision** — Use a native `dialog` opened with `showModal()`, a named dialog heading, and a native radio group for rating bands. Style the whole radio label as the clickable rating row. Use a persistent polite status region for filter and append updates. Follow the [UI contract](contracts/reviews-dialog.md) for initial focus, dismissal, and focus after disappearing controls. [HTML dialog](https://html.spec.whatwg.org/multipage/interactive-elements.html#the-dialog-element) · [WAI modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) · [WAI radio group pattern](https://www.w3.org/WAI/ARIA/apg/patterns/radio/) · [WCAG status message technique](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA22)
- **Rationale** — The browser provides modal background handling and radio keyboard behavior. An initially unchecked group supports the unfiltered state and checking the current rating again leaves it selected. A status message reports the result without requiring focus to leave the control.
- **Alternatives considered** — A dialog library would add a dependency to implement behavior available in the target browsers. A custom filter widget would require reproducing radio-group focus and selection behavior.

## Responsive batching and rendering

- **Decision** — Use the spec's 1024 CSS pixel threshold for the CSS layout and the `matchMedia` query. Keep an active rating and an optional expanded count in local state. Derive the summary, matching list, visible entries, and button label from the normalized catalog, current product, and that state. Derive the first batch from the current width until the user expands it, then preserve the revealed count on resize. [Window.matchMedia](https://developer.mozilla.org/en-US/docs/Web/API/Window/matchMedia)
- **Rationale** — An expanded count supports resizing across page sizes while keeping previous reviews. A page number alone would change the visible count when the batch size changes. The small data set and limited initial batch support rendering without list virtualization.
- **Alternatives considered** — Replacing batches would break continuous reading. Introducing a state library would move two local interaction values into a separate dependency. Windowing the review list would add focus and reading-order concerns for this data volume.

## Test and accessibility strategy

- **Decision** — Use Vitest for data validation and deterministic logic, Playwright for critical flows across Chromium, Firefox, and WebKit, and an automated axe scan for representative review states. Supplement those checks with acceptance runs in actual Chrome, Firefox, and Safari, visual comparison with the nine references, and manual keyboard and assistive-technology verification. [Vitest guide](https://vitest.dev/guide/) · [Playwright browser support](https://playwright.dev/docs/browsers) · [Playwright accessibility testing](https://playwright.dev/docs/accessibility-testing) · [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- **Rationale** — Unit tests isolate date, aggregation, and paging boundaries. Automated browser tests cover layout and interaction regressions, and can replace remote images with deterministic fixtures. Playwright uses patched Firefox and WebKit builds, so installed-browser acceptance runs cover the requested products. Focus, meaningful announcements, zoom, and contrast still need human verification.
- **Alternatives considered** — Browser-only tests would make small data failures slower to isolate. An automated-only accessibility check would leave keyboard flow, visual fidelity, and actual announcements unverified.
