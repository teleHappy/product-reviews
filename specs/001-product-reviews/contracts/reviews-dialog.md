# UI Contract: Product Reviews Dialog

## Host integration

The dialog accepts a validated catalog, a known product ID, and an open state. The host owns product selection and receives a close notification for the close button or Escape. The standalone entry point exposes a labeled product selector with Voyager Hoodie selected initially and City Quilted Jacket available for the empty state. The “View reviews” button opens the dialog for the current selection. See the [data model](../data-model.md).

## Presentation and interactions

| State or action | Contract |
| --- | --- |
| Open populated product | Present a product-named modal over a backdrop, with a labeled close button, overall rating, review count, five rating controls, and the first reviews. |
| Open product with no reviews | Show 0, unfilled stars, and visibly disabled 0% rating bands. Show the illustrated “No reviews yet!” state. Omit the filter clearing and pagination controls. |
| Select a rating | Mark exactly one rating selected and expose the state to assistive technology. Show the first matching batch and “Clear filter”. Keep the complete product summary visible. |
| Select a rating with no matches | Show “No reviews match this rating” in the list area using the empty-state design. Keep the selected rating and “Clear filter” available. Omit the pagination control. |
| Activate “Clear filter” | Clear the checked rating, restore the first unfiltered batch, and remove the control. |
| Reveal more | Append the next matching entries. Label the action “Show X more reviews”, or “Show 1 more review”. Hide it once every matching review is visible. |
| Resize across 1024 CSS px | Use a stacked summary above the list below 1024 px and a side-by-side layout at or above 1024 px. Recalculate the next batch using the width rule and retain expanded entries. |
| Dismiss | Close via the labeled close button or Escape. Release modal focus and restore it to the opener or the host's logical fallback if the opener is gone. |

## Semantics, focus, and responsive presentation

- Name the native modal by its product-specific heading and focus that heading on open. Keep keyboard navigation inside the open modal and give the close button a visible focus state.
- Use labeled native radios for the rating bands. The complete row can be selected. An active indicator supplements color, and normal, hover, visible focus, and disabled appearances are distinguishable. Bands showing 0% remain usable when the product has any reviews.
- Keep focus on the selected band when changing filters. Reset the results to the start and keep the focused radio visible when adjusting scroll in a stacked or short viewport. When “Clear filter” disappears, focus the previously selected band.
- Keep focus on the pagination button while it remains visible. If the final append removes it, focus the first newly revealed review heading. If resizing removes a focused pagination button, focus the results heading.
- Keep one polite status region mounted while the dialog is open. Announce matching counts or the filtered-empty result after a filter change, and the number added and total visible after an append. Keep the individual reviews in an ordered reading sequence.
- Expose the overall and individual numeric ratings to assistive technology as values out of five. Where the star treatment lacks enough visual contrast to communicate a rating on its own, provide equivalent visible numeric text. Treat avatars duplicating the nearby reviewer name and decorative empty-state art as decorative.
- Keep the summary before the list in reading order, retain vertically reachable actions, and match the [reference designs](../../../designs/) at 375, 768, and 1440 CSS px. Support reflow at 320 CSS px and 200% text resize. Check contrast, target size or spacing, and unobscured focus against WCAG 2.2 AA. [WCAG 2.2](https://www.w3.org/TR/WCAG22/) · [WAI modal pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)
