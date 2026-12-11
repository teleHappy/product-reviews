import { describe, expect, it } from 'vitest';
import { catalog } from '../../src/reviews/review-data';
import { filterReviews, getProductReviews } from '../../src/reviews/review-model';

if (!catalog) throw new Error('Supplied catalog failed validation');
const reviews = getProductReviews(catalog, 'voyager-hoodie');

describe('filterReviews', () => {
  it('returns only the exact rating in the original order', () => {
    const match = filterReviews(reviews, 4);
    expect(match).toHaveLength(22);
    expect(match.every((review) => review.rating === 4)).toBe(true);
    expect(match.map((review) => review.sourceIndex)).toEqual(
      reviews.filter((review) => review.rating === 4).map((review) => review.sourceIndex),
    );
  });

  it('supports both an unfiltered view and an empty match', () => {
    expect(filterReviews(reviews, null)).toEqual(reviews);
    expect(filterReviews(reviews, 1)).toEqual([]);
  });
});
