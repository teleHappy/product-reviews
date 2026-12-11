import { describe, expect, it } from 'vitest';
import products from '../../data/products.json';
import reviewers from '../../data/users.json';
import reviews from '../../data/product-reviews.json';
import { normalizeCatalog } from '../../src/reviews/review-data';

const product = { product_id: 'sample', name: 'Sample Product' };
const reviewer = { user_id: 'jane', name: 'Jane Doe' };
const review = {
  product_id: 'sample',
  user_id: 'jane',
  rating: 5,
  created_at: '2024-02-29',
};

describe('normalizeCatalog', () => {
  it('accepts the supplied catalog and indexes its relationships', () => {
    const catalog = normalizeCatalog({ products, reviewers, reviews });
    expect(catalog?.products.size).toBe(19);
    expect(catalog?.reviewers.size).toBe(91);
    expect(catalog?.reviews).toHaveLength(139);
    expect(catalog?.reviews[0]?.sourceIndex).toBe(0);
  });

  it('keeps the source index and normalizes optional presentation fields', () => {
    const catalog = normalizeCatalog({
      products: [product],
      reviewers: [{ ...reviewer, avatar_url: 'http://example.com/avatar' }],
      reviews: [review, { ...review, content: '  ' }, { ...review, content: ' Works well. ' }],
    });
    expect(catalog?.reviewers.get('jane')?.avatarUrl).toBeNull();
    expect(catalog?.reviews.map(({ sourceIndex, content }) => [sourceIndex, content])).toEqual([
      [0, null], [1, null], [2, 'Works well.'],
    ]);
  });

  it('accepts an HTTPS avatar and a valid product without reviews', () => {
    const catalog = normalizeCatalog({
      products: [product],
      reviewers: [{ ...reviewer, avatar_url: 'https://example.com/avatar' }],
      reviews: [],
    });
    expect(catalog?.reviewers.get('jane')?.avatarUrl).toBe('https://example.com/avatar');
    expect(catalog?.reviews).toEqual([]);
  });

  it('rejects malformed collections, duplicate IDs, and blank names or IDs', () => {
    const valid = { products: [product], reviewers: [reviewer], reviews: [review] };
    expect(normalizeCatalog({ ...valid, products: null })).toBeNull();
    expect(normalizeCatalog({ ...valid, products: [product, product] })).toBeNull();
    expect(normalizeCatalog({ ...valid, reviewers: [reviewer, reviewer] })).toBeNull();
    expect(normalizeCatalog({ ...valid, products: [{ ...product, name: ' ' }] })).toBeNull();
    expect(normalizeCatalog({ ...valid, reviewers: [{ ...reviewer, user_id: '' }] })).toBeNull();
  });

  it.each([
    { product_id: 'missing' },
    { user_id: 'missing' },
    { rating: 0 },
    { rating: 2.5 },
    { rating: 6 },
    { created_at: '2023-02-29' },
    { created_at: '2024-2-9' },
    { content: false },
  ])('rejects an invalid row (%j)', (invalid) => {
    expect(normalizeCatalog({
      products: [product], reviewers: [reviewer], reviews: [{ ...review, ...invalid }],
    })).toBeNull();
  });
});
