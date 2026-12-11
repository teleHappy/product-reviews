import { describe, expect, it } from 'vitest';
import { catalog, normalizeCatalog } from '../../src/reviews/review-data';
import {
  formatReviewDate, getBatchSize, getInitials, getProductReviews, summarizeReviews,
} from '../../src/reviews/review-model';

if (!catalog) throw new Error('Supplied catalog failed validation');
const suppliedCatalog = catalog;

describe('review summary', () => {
  it('scopes the list to Voyager Hoodie and sorts it newest first', () => {
    const rows = getProductReviews(suppliedCatalog, 'voyager-hoodie');
    expect(rows).toHaveLength(62);
    expect(rows.every((review) => review.productId === 'voyager-hoodie')).toBe(true);
    expect(rows[0]).toMatchObject({ reviewerId: 'lilia-mcknight', calendarDate: '2024-05-26' });
    expect(rows.map((review) => review.calendarDate)).toEqual(
      rows.map((review) => review.calendarDate).sort().reverse(),
    );
  });

  it('preserves source order among same-date reviews', () => {
    const sample = normalizeCatalog({
      products: [{ product_id: 'sample', name: 'Sample' }],
      reviewers: [{ user_id: 'jane', name: 'Jane Doe' }],
      reviews: ['2024-02-29', '2024-03-02', '2024-02-29'].map((date) => ({
        product_id: 'sample', user_id: 'jane', rating: 5, created_at: date,
      })),
    });
    if (!sample) throw new Error('Invalid test fixture');
    expect(getProductReviews(sample, 'sample').map((row) => row.sourceIndex)).toEqual([1, 0, 2]);
  });

  it('includes rating-only reviews and rounds each displayed band independently', () => {
    const summary = summarizeReviews(getProductReviews(suppliedCatalog, 'voyager-hoodie'));
    expect(summary.reviewCount).toBe(62);
    expect(summary.averageRating.toFixed(1)).toBe('4.1');
    expect(summary.bands.map((band) => band.percent)).toEqual([39, 35, 19, 6, 0]);
    expect(summary.bands[0]?.proportion).toBe(24 / 62);
  });

  it('has five zero bands for a product without reviews', () => {
    const summary = summarizeReviews(getProductReviews(suppliedCatalog, 'city-quilted-jacket'));
    expect(summary.reviewCount).toBe(0);
    expect(summary.averageRating).toBe(0);
    expect(summary.bands.map((band) => band.percent)).toEqual([0, 0, 0, 0, 0]);
  });

  it('uses English date labels and up to two initials', () => {
    expect(formatReviewDate('2024-03-08')).toBe('March 8, 2024');
    expect(formatReviewDate('0002-02-01')).toBe('February 1, 0002');
    expect(getInitials('  Natali   Craig  ')).toBe('NC');
    expect(getInitials('Darren Holmes Smith')).toBe('DH');
    expect(getInitials('Élodie')).toBe('É');
  });

  it('uses the desktop media query to choose the batch size', () => {
    expect(getBatchSize(false)).toBe(10);
    expect(getBatchSize(true)).toBe(12);
  });
});
