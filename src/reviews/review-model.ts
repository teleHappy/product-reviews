import type { Catalog, Rating, Review } from './review-data';

export const desktopMediaQuery = '(min-width: 1024px)';

const bandLabels: ReadonlyArray<{ rating: Rating; label: string }> = [
  { rating: 5, label: 'Excellent' },
  { rating: 4, label: 'Good' },
  { rating: 3, label: 'Average' },
  { rating: 2, label: 'Below Average' },
  { rating: 1, label: 'Poor' },
];

const monthAndDay = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
});

export function getProductReviews(catalog: Catalog, productId: string): Review[] {
  return catalog.reviews
    .filter((review) => review.productId === productId)
    .sort((first, second) => (
      second.calendarDate.localeCompare(first.calendarDate) || first.sourceIndex - second.sourceIndex
    ));
}

export function filterReviews(reviews: readonly Review[], rating: Rating | null): readonly Review[] {
  return rating === null ? reviews : reviews.filter((review) => review.rating === rating);
}

export function formatReviewCount(count: number): string {
  return `${count} ${count === 1 ? 'review' : 'reviews'}`;
}

export function formatReviewDate(calendarDate: string): string {
  return `${monthAndDay.format(new Date(`${calendarDate}T00:00:00Z`))}, ${calendarDate.slice(0, 4)}`;
}

export function getInitials(name: string): string {
  return name.trim().split(/\s+/u).slice(0, 2)
    .map((word) => Array.from(word.toLocaleUpperCase('en-US'))[0] ?? '')
    .join('');
}

export function getBatchSize(desktop: boolean): number {
  return desktop ? 12 : 10;
}

export function getReviewPage(matchCount: number, batchSize: number, expandedCount: number | null) {
  const visibleCount = Math.min(matchCount, expandedCount ?? batchSize);
  const nextCount = Math.min(batchSize, matchCount - visibleCount);
  const nextLabel = nextCount > 0 ? `Show ${nextCount} more ${nextCount === 1 ? 'review' : 'reviews'}` : null;
  return { visibleCount, nextCount, nextLabel };
}

export function summarizeReviews(reviews: readonly Review[]) {
  const counts: Record<Rating, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let total = 0;
  for (const review of reviews) {
    counts[review.rating] += 1;
    total += review.rating;
  }

  const reviewCount = reviews.length;
  return {
    reviewCount,
    averageRating: reviewCount ? total / reviewCount : 0,
    bands: bandLabels.map(({ rating, label }) => {
      const count = counts[rating];
      const proportion = reviewCount ? count / reviewCount : 0;
      return { rating, label, count, proportion, percent: Math.round(proportion * 100) };
    }),
  };
}

export type ReviewSummary = ReturnType<typeof summarizeReviews>;
