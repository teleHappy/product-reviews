# Data Model: Product Reviews

## Fixture boundary

Read [products.json](../../data/products.json), [users.json](../../data/users.json), and [product-reviews.json](../../data/product-reviews.json) once at startup. Treat imported values as unknown until their required fields and relationships are validated. Keep only the fields below and accept unrelated source fields without carrying them into the feature.

| Entity | Normalized field | Source and validation |
| --- | --- | --- |
| Product | `id` | `product_id`, a unique nonblank string |
| Product | `name` | `name`, a nonblank display string |
| Reviewer | `id` | `user_id`, a unique nonblank string |
| Reviewer | `name` | `name`, a nonblank display string |
| Reviewer | `avatarUrl` | `avatar_url`, an optional HTTPS URL. Missing, null, blank, or unusable values become `null`. An image load error also triggers initials. |
| Review | `sourceIndex` | Zero-based position in the source array, unique within that fixture snapshot |
| Review | `productId` | `product_id`, a reference to a known product |
| Review | `reviewerId` | `user_id`, a reference to a known reviewer |
| Review | `rating` | `rating`, an integer in `1 \| 2 \| 3 \| 4 \| 5` |
| Review | `content` | `content`, a text value or `null`. Missing, null, empty, or whitespace-only content becomes `null`. |
| Review | `calendarDate` | `created_at`, a real calendar date in `YYYY-MM-DD` form |

Each review belongs to one product and has one reviewer. Products and reviewers can have multiple review rows. Create product and reviewer lookups once. A malformed collection, invalid required field, or unknown review reference makes the catalog unavailable. The host shows a concise accessible “Reviews are unavailable” message so invalid data remains distinguishable from a valid product with zero reviews.

For the selected product, sort by `calendarDate` descending and by `sourceIndex` ascending within the same date. Use the source index as the review list key through filtering and pagination. Derive the initials from the first letter of each of the first two available words. Format dates as English month, unpadded day, and four-digit year using the recorded calendar day.

## Summary and visible result

| Value | Derivation |
| --- | --- |
| `reviewCount` | Count of all reviews for the current product, including ratings without a written body |
| `averageRating` | Sum of ratings divided by `reviewCount`, or zero for an empty product. Render one decimal place for populated products and `0` for empty products. |
| `bands` | Five entries in 5-to-1 order labeled Excellent, Good, Average, Below Average, and Poor. Each has its rating, count, proportion, and rounded whole-percent label. An empty product has zero counts and proportions. |
| `matchingReviews` | The ordered product reviews when no filter is selected, otherwise the ordered rows with the exact selected rating |
| `batchSize` | 12 at widths of at least 1024 CSS pixels and 10 below |
| `visibleCount` | The smaller of the matching count and the requested visible count, which starts at the batch size and becomes the expanded count after an append |
| `nextCount` | The smaller of `batchSize` and `matchingReviews.length - visibleCount` |

The summary always uses the complete product review set. The list is the first `visibleCount` rows of the matching set. Clamp the visible count to the matching count so `nextCount` is never negative. A next count of zero has no pagination action.

## Session state transitions

The host owns the selected product and open state. Within an open dialog, track the selected rating as a rating or `null` and the expanded count as a number or `null`. Derive all remaining values.

| Event | State and result |
| --- | --- |
| Open or switch product | Clear the selected rating and expanded count. Show the first batch or the product-empty state. |
| Choose a different rating | Set the new rating and clear the expanded count. Show the first matching batch or the filtered-empty state. |
| Choose the current rating | Preserve the rating and expanded count. |
| Clear filter | Clear the rating and expanded count. Show the first unfiltered batch. |
| Reveal more | Set the expanded count to the visible count plus the next count. Previously shown rows stay in order. |
| Cross the desktop breakpoint | Change the batch size. Derive a new first batch if the expanded count is `null`, otherwise retain the revealed rows and recompute the next count. |
| Dismiss | End the session. The next opening starts from the first unfiltered batch. |

See the [dialog contract](contracts/reviews-dialog.md) for focus and result announcements.
