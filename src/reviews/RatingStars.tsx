const starPositions = [0, 1, 2, 3, 4] as const;

export function RatingStars({ rating }: { rating: number }) {
  return (
    <span className="rating-stars" aria-hidden="true">
      {starPositions.map((position) => {
        const fill = Math.max(0, Math.min(1, rating - position));
        return (
          <span key={position} className="rating-stars__star">
            <span className="rating-stars__fill" style={{ width: `${fill * 100}%` }} />
          </span>
        );
      })}
    </span>
  );
}
