import { useId, useRef } from 'react';
import type { Rating } from './review-data';
import { formatReviewCount } from './review-model';
import type { ReviewSummary } from './review-model';
import { RatingStars } from './RatingStars';

interface RatingSummaryProps {
  summary: ReviewSummary;
  activeRating: Rating | null;
  onRatingChange: (rating: Rating | null) => void;
}

export function RatingSummary({ summary, activeRating, onRatingChange }: RatingSummaryProps) {
  const { reviewCount, averageRating, bands } = summary;
  const score = reviewCount ? averageRating.toFixed(1) : '0';
  const groupName = useId();
  const radios = useRef(new Map<Rating, HTMLInputElement>());

  function clearRating() {
    if (activeRating === null) return;
    radios.current.get(activeRating)?.focus({ preventScroll: true });
    onRatingChange(null);
  }

  return (
    <section className="rating-summary" aria-label="Rating summary">
      <h3>Overall Rating</h3>
      <div className="rating-summary__score">
        <span className="rating-summary__value">
          <span>{score}</span><span className="visually-hidden"> out of 5 stars</span>
        </span>
        <RatingStars rating={Number(score)} />
        {reviewCount > 0 && (
          <span className="rating-summary__count">
            Based on {formatReviewCount(reviewCount)}
          </span>
        )}
      </div>
      <fieldset className="rating-bands" disabled={reviewCount === 0}>
        <legend className="visually-hidden">Filter reviews by rating</legend>
        {bands.map(({ rating, label, proportion, percent }) => (
          <label key={rating} className="rating-band">
            <input
              className="visually-hidden"
              type="radio"
              name={groupName}
              value={rating}
              aria-label={`${label}, ${rating} ${rating === 1 ? 'star' : 'stars'}, ${percent} percent`}
              checked={activeRating === rating}
              ref={(element) => {
                if (element) radios.current.set(rating, element);
                else radios.current.delete(rating);
              }}
              onClick={(event) => event.currentTarget.focus({ preventScroll: true })}
              onChange={() => onRatingChange(rating)}
            />
            <span className="rating-band__label">{label}</span>
            <span className="rating-band__track" aria-hidden="true">
              <span data-rating={rating} style={{ width: `${proportion * 100}%` }} />
            </span>
            <span>{percent}%</span>
          </label>
        ))}
      </fieldset>
      {activeRating !== null && (
        <button type="button" className="review-button rating-summary__clear" onClick={clearRating}>Clear filter</button>
      )}
    </section>
  );
}
