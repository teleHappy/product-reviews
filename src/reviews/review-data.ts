import products from '../../data/products.json';
import reviewers from '../../data/users.json';
import reviews from '../../data/product-reviews.json';

export type Rating = 1 | 2 | 3 | 4 | 5;

export interface Product {
  id: string;
  name: string;
}

export interface Reviewer {
  id: string;
  name: string;
  avatarUrl: string | null;
}

export interface Review {
  sourceIndex: number;
  productId: string;
  reviewerId: string;
  rating: Rating;
  content: string | null;
  calendarDate: string;
}

export interface Catalog {
  products: ReadonlyMap<string, Product>;
  reviewers: ReadonlyMap<string, Reviewer>;
  reviews: readonly Review[];
}

interface RawCatalog {
  products: unknown;
  reviewers: unknown;
  reviews: unknown;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readText(value: unknown): string | null {
  return typeof value === 'string' ? value.trim() || null : null;
}

function indexById<T extends Product>(
  rows: unknown,
  idField: 'product_id' | 'user_id',
  readEntity: (identity: Product, row: Record<string, unknown>) => T,
): Map<string, T> | null {
  if (!Array.isArray(rows)) return null;

  const index = new Map<string, T>();
  for (const row of rows) {
    if (!isRecord(row)) return null;
    const id = readText(row[idField]);
    const name = readText(row.name);
    if (!id || !name || index.has(id)) return null;
    index.set(id, readEntity({ id, name }, row));
  }
  return index;
}

function readAvatar(value: unknown): string | null {
  const text = readText(value);
  if (!text) return null;
  try {
    const url = new URL(text);
    return url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}

function isRating(value: unknown): value is Rating {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 5;
}

function isCalendarDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function normalizeCatalog(raw: RawCatalog): Catalog | null {
  const productIndex = indexById(raw.products, 'product_id', (identity) => identity);
  const reviewerIndex = indexById(raw.reviewers, 'user_id', (identity, row) => ({
    ...identity,
    avatarUrl: readAvatar(row.avatar_url),
  }));
  if (!productIndex || !reviewerIndex || !Array.isArray(raw.reviews)) return null;

  const normalized: Review[] = [];
  for (const [sourceIndex, row] of raw.reviews.entries()) {
    if (!isRecord(row)) return null;
    const productId = readText(row.product_id);
    const reviewerId = readText(row.user_id);
    const { rating, content, created_at: calendarDate } = row;
    if (!productId || !productIndex.has(productId) || !reviewerId || !reviewerIndex.has(reviewerId)) {
      return null;
    }
    if (!isRating(rating) || !isCalendarDate(calendarDate)) return null;
    if (content !== null && content !== undefined && typeof content !== 'string') return null;

    normalized.push({ sourceIndex, productId, reviewerId, rating, calendarDate, content: readText(content) });
  }

  return { products: productIndex, reviewers: reviewerIndex, reviews: normalized };
}

export const catalog = normalizeCatalog({ products, reviewers, reviews });
