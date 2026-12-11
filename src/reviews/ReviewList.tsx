import { useState } from 'react';
import type { Review, Reviewer } from './review-data';
import { formatReviewDate, getInitials } from './review-model';
import { RatingStars } from './RatingStars';

function Avatar({ reviewer }: { reviewer: Reviewer }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const { avatarUrl, name } = reviewer;

  return avatarUrl && avatarUrl !== failedUrl ? (
    <img
      className="review-avatar"
      src={avatarUrl}
      alt=""
      width={48}
      height={48}
      loading="lazy"
      decoding="async"
      onError={() => setFailedUrl(avatarUrl)}
    />
  ) : (
    <span className="review-avatar" aria-hidden="true">{getInitials(name)}</span>
  );
}

interface ReviewListProps {
  reviews: readonly Review[];
  reviewers: ReadonlyMap<string, Reviewer>;
  filtered: boolean;
}

export function ReviewList({ reviews, reviewers, filtered }: ReviewListProps) {
  if (reviews.length === 0) {
    return (
      <div className={filtered ? 'review-empty' : 'review-empty review-empty--product'}>
        <span className="review-empty__icon" aria-hidden="true"><span /></span>
        <h4>{filtered ? 'No reviews match this rating' : 'No reviews yet!'}</h4>
        {!filtered && <p>Be the first to review this product</p>}
      </div>
    );
  }

  return (
    <ol className="review-list" aria-label="Reviews" role="list">
      {reviews.map(({ sourceIndex, reviewerId, rating, calendarDate, content }) => {
        const reviewer = reviewers.get(reviewerId);
        if (!reviewer) return null;

        return (
          <li key={sourceIndex} className="review-card" data-review-index={sourceIndex}>
            <div className="review-card__header">
              <Avatar reviewer={reviewer} />
              <div className="review-card__details">
                <h4 tabIndex={-1}>{reviewer.name}</h4>
                <div className="review-card__rating">
                  <RatingStars rating={rating} />
                  <span className="review-card__score">
                    <span aria-hidden="true">{rating}/5</span>
                    <span className="visually-hidden">{rating} out of 5 stars</span>
                  </span>
                </div>
              </div>
              <time className="review-card__date" dateTime={calendarDate}>
                {formatReviewDate(calendarDate)}
              </time>
            </div>
            {content && <p className="review-card__text">{content}</p>}
          </li>
        );
      })}
    </ol>
  );
}
