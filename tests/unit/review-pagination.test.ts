import { describe, expect, it } from 'vitest';
import { getReviewPage } from '../../src/reviews/review-model';

describe('getReviewPage', () => {
  it.each([
    { count: 17, limit: 12, expanded: null, shown: 12, remaining: 5, label: 'Show 5 more reviews' },
    { count: 13, limit: 12, expanded: null, shown: 12, remaining: 1, label: 'Show 1 more review' },
    { count: 12, limit: 12, expanded: null, shown: 12, remaining: 0, label: null },
    { count: 62, limit: 10, expanded: 60, shown: 60, remaining: 2, label: 'Show 2 more reviews' },
    { count: 62, limit: 12, expanded: 20, shown: 20, remaining: 12, label: 'Show 12 more reviews' },
    { count: 3, limit: 10, expanded: 20, shown: 3, remaining: 0, label: null },
    { count: 0, limit: 10, expanded: null, shown: 0, remaining: 0, label: null },
  ])('uses limit $limit and shows $shown of $count', ({ count, limit, expanded, shown, remaining, label }) => {
    expect(getReviewPage(count, limit, expanded)).toEqual({
      visibleCount: shown,
      nextCount: remaining,
      nextLabel: label,
    });
  });
});
