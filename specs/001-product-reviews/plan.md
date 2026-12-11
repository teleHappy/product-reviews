# Implementation Plan: Product Reviews

**Branch**: `main` | **Feature**: `001-product-reviews` | **Date**: 2026-12-11

**Spec**: [Product Reviews specification](spec.md)

## Summary

Build an accessible reviews dialog for the current product. Validate the supplied fixtures on startup, derive the overall summary from all product ratings, and keep filtering and pagination in the dialog. Show the first 12 reviews on desktop or 10 on mobile and tablet, and append matching reviews in place. Use the supplied designs for the responsive layout and both empty states.

## Technical Context

| Area | Decision |
| --- | --- |
| Language and version | React 19, strict TypeScript 6.0.x, Node.js 24 LTS and npm for development |
| Primary dependencies | React and React DOM at runtime. Vite with its official React plugin, TypeScript, ESLint with `typescript-eslint`, Vitest, Playwright, and `@axe-core/playwright` for development and testing. |
| Storage | Bundled read-only [catalog](../../data/products.json), [reviewers](../../data/users.json), and [reviews](../../data/product-reviews.json). The dialog session state lives in memory. |
| Testing | Vitest for normalization and derived values. Playwright for critical behavior across Chromium, Firefox, and WebKit. Installed-browser acceptance and manual visual and accessibility checks complete verification. |
| Target platform | Current Chrome, Firefox, and Safari. Compare layouts at 375, 768, and 1440 CSS px and use a shared 1024 px desktop threshold for layout and batching. |
| Project type | Single-page React frontend extending the repository's current HTML entry point |
| Performance goals | Render only the currently revealed reviews. The optional target is a median of one second to a readable initial list over five documented mobile runs. |
| Constraints | WCAG 2.2 AA, stable ordering for date ties, source calendar dates, and product-wide summary values throughout filtering and pagination. Review submission is outside this release. |
| Scale and scope | One dialog and a small standalone host using 19 products, 91 reviewers, and 139 supplied review records |

The shell reported Node 18.19.0 at planning time. Set up Node 24 before installing the implementation toolchain. The environment check found Chrome and Safari. Use a workstation with installed Firefox for its native-browser acceptance run. [Research and sources](research.md) · [Validation quickstart](quickstart.md)

## Constitution Check

The pre-design assessment and post-design review pass for planning. The design below records how implementation will satisfy each gate.

| Gate | Planned evidence |
| --- | --- |
| Type safety | Compile the application and tests with strict TypeScript. Validate the imported fixture data at the boundary, including required fields and cross-references. |
| WCAG 2.2 AA | Implement the dialog and rating group using native controls. Verify keyboard navigation, focus restoration, status messages, reflow, and contrast, and record accessibility findings for each applicable state. |
| Composable architecture and dependency restraint | Keep the typed data boundary, pure review logic, dialog, summary, and list focused. Use local state, native browser controls, and plain CSS. The research records the purpose of development dependencies. |
| Critical behavior tests | Automate product scoping, summary and date handling, filter replacement and clearing, batch sizes and append behavior, both empty states, keyboard dismissal, and focus after controls disappear. |
| Verifiable acceptance criteria | Use the three user stories and measurable outcomes in the spec. The quickstart maps them to supplied fixtures, controlled boundary fixtures, and nine design comparisons. |
| Completion gates | Record passing `npm run typecheck`, `npm run lint`, `npm run test:unit`, `npm run test:e2e`, and `npm run build` on the same revision, plus browser and accessibility results. |
| Human architecture review | On 2026-12-11, the user confirmed review of the React/Vite setup, client-only fixture validation boundary, and host-to-dialog contract, and authorized implementation as planned. Rationale is recorded in [Research](research.md) and the [UI contract](contracts/reviews-dialog.md). |

## Project Structure

### Documentation (this feature)

```text
specs/001-product-reviews/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── reviews-dialog.md
└── checklists/
    └── requirements.md
```

### Source Code (repository root)

```text
index.html
package.json
package-lock.json
tsconfig.json
eslint.config.js
vite.config.ts
playwright.config.ts
data/
├── products.json
├── product-reviews.json
└── users.json
src/
├── main.tsx
├── App.tsx
└── reviews/
    ├── ReviewsDialog.tsx
    ├── RatingSummary.tsx
    ├── ReviewList.tsx
    ├── review-data.ts
    ├── review-model.ts
    └── reviews.css
tests/
├── unit/
└── e2e/
```

The root HTML loads the typed React entry point. The standalone host manages product selection and dialog open state. Keep normalization in `review-data.ts`, derivation in `review-model.ts`, and rendering in the reviews components. The dialog owns filter and expansion state. Co-locate review styles with those components and preserve the source data and design references.

## Phase 0: Research

The research establishes the runtime and tooling requirements, fixture validation rules, date and summary handling, modal interaction approach, and test strategy. [Research decisions](research.md)

## Phase 1: Design and Contracts

The data model defines fixture fields, derived values, and state transitions. The UI contract defines host integration, visible states, focus, and announcements. The quickstart defines the expected commands and verification steps. [Data model](data-model.md) · [UI contract](contracts/reviews-dialog.md) · [Validation quickstart](quickstart.md)
