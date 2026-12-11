import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent, RefObject } from 'react';
import type { Catalog, Rating } from './review-data';
import {
  desktopMediaQuery, filterReviews, formatReviewCount, getBatchSize, getProductReviews, getReviewPage,
  summarizeReviews,
} from './review-model';
import { RatingSummary } from './RatingSummary';
import { ReviewList } from './ReviewList';
import './reviews.css';

function isDesktop() {
  return window.matchMedia(desktopMediaQuery).matches;
}

function ReviewContent({ catalog, productId }: { catalog: Catalog; productId: string }) {
  const [desktop, setDesktop] = useState(isDesktop);
  const [activeRating, setActiveRating] = useState<Rating | null>(null);
  const [expandedCount, setExpandedCount] = useState<number | null>(null);
  const [status, setStatus] = useState('');
  const resultsRef = useRef<HTMLElement>(null);
  const resultsHeading = useRef<HTMLHeadingElement>(null);
  const paginationButton = useRef<HTMLButtonElement>(null);
  const pendingFocus = useRef<number | 'results' | null>(null);
  const reviews = getProductReviews(catalog, productId);
  const summary = summarizeReviews(reviews);
  const matches = filterReviews(reviews, activeRating);
  const { visibleCount, nextCount, nextLabel } = getReviewPage(matches.length, getBatchSize(desktop), expandedCount);

  useEffect(() => {
    const query = window.matchMedia(desktopMediaQuery);
    function updateBatch(event: MediaQueryListEvent) {
      if (paginationButton.current === document.activeElement && pendingFocus.current === null) {
        pendingFocus.current = 'results';
      }
      setDesktop(event.matches);
    }
    query.addEventListener('change', updateBatch);
    setDesktop(query.matches);
    return () => query.removeEventListener('change', updateBatch);
  }, []);

  useLayoutEffect(() => {
    const results = resultsRef.current;
    const dialog = results?.closest('dialog');
    const band = document.activeElement?.closest('.rating-band');
    if (!results || !dialog?.open || !band) return;

    const origin = dialog.getBoundingClientRect().top - dialog.scrollTop;
    const inset = Number.parseFloat(getComputedStyle(dialog).scrollPaddingTop) || 0;
    const bandBounds = band.getBoundingClientRect();
    const resultsStart = results.getBoundingClientRect().top - origin - inset;
    const focusStart = bandBounds.top - origin - inset;
    const focusEnd = bandBounds.bottom - origin - dialog.clientHeight + 4;
    dialog.scrollTop = Math.max(0, focusEnd, Math.min(resultsStart, focusStart));
  }, [activeRating]);

  useLayoutEffect(() => {
    const focus = pendingFocus.current;
    pendingFocus.current = null;
    if (focus === null || (focus === 'results' && nextLabel !== null)) return;

    const reviewHeading = typeof focus === 'number'
      ? resultsRef.current?.querySelector<HTMLHeadingElement>(`[data-review-index="${focus}"] h4`)
      : null;
    const target = reviewHeading ?? resultsHeading.current;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'nearest' });
  }, [desktop, nextLabel, visibleCount]);

  function changeRating(rating: Rating | null) {
    if (activeRating === rating) return;
    setActiveRating(rating);
    setExpandedCount(null);
    if (rating === null) {
      setStatus(`Filter cleared. ${formatReviewCount(summary.reviewCount)}.`);
      return;
    }
    const band = summary.bands.find((item) => item.rating === rating);
    if (!band) return;
    setStatus(band.count === 0 ? `No reviews match ${band.label}.` :
      `${formatReviewCount(band.count)} ${band.count === 1 ? 'matches' : 'match'} ${band.label}.`);
  }

  function revealMore() {
    const firstNewReview = matches[visibleCount];
    if (!firstNewReview || nextCount === 0) return;

    const totalShown = visibleCount + nextCount;
    if (totalShown === matches.length) pendingFocus.current = firstNewReview.sourceIndex;
    else paginationButton.current?.focus({ preventScroll: true });

    setExpandedCount(totalShown);
    setStatus(`${formatReviewCount(nextCount)} added. ${totalShown} shown.`);
  }

  return (
    <div className="review-dialog__content">
      <RatingSummary summary={summary} activeRating={activeRating} onRatingChange={changeRating} />
      <section ref={resultsRef} className="review-results" aria-label="Review results">
        <h3 className="visually-hidden" ref={resultsHeading} tabIndex={-1}>Reviews</h3>
        <div className="visually-hidden" role="status" aria-live="polite" aria-atomic="true">{status}</div>
        <ReviewList reviews={matches.slice(0, visibleCount)} reviewers={catalog.reviewers} filtered={activeRating !== null} />
        {nextLabel && (
          <button className="review-button review-pagination" type="button" ref={paginationButton} onClick={revealMore}>
            {nextLabel}
          </button>
        )}
      </section>
    </div>
  );
}

interface ReviewsDialogProps {
  catalog: Catalog;
  productId: string;
  open: boolean;
  onClose: () => void;
  opener?: RefObject<HTMLElement | null>;
  fallbackFocus?: RefObject<HTMLElement | null>;
}

export function ReviewsDialog({ catalog, productId, open, onClose, opener, fallbackFocus }: ReviewsDialogProps) {
  const product = catalog.products.get(productId);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      const active = document.activeElement;
      previousFocus.current = opener?.current ?? (active instanceof HTMLElement ? active : null);
      dialog.showModal();
      dialog.scrollTop = 0;
      titleRef.current?.focus({ preventScroll: true });
    } else if (!open && dialog.open) {
      dialog.close();
      const target = previousFocus.current?.isConnected ? previousFocus.current : fallbackFocus?.current;
      target?.focus();
    }
  }, [open, opener, fallbackFocus, product]);

  function wrapTab(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== 'Tab') return;

    const dialog = event.currentTarget;
    const buttons = [...dialog.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')];
    const first = buttons[0];
    if (!first) return;
    const lastButton = buttons.at(-1);
    const last = lastButton !== first && lastButton ? lastButton :
      dialog.querySelector<HTMLInputElement>('input:checked:not(:disabled)') ??
      dialog.querySelector<HTMLInputElement>('input[type="radio"]:not(:disabled)') ?? first;

    const active = document.activeElement;
    const afterLast = active instanceof HTMLElement && active.tabIndex < 0 &&
      Boolean(last.compareDocumentPosition(active) & Node.DOCUMENT_POSITION_FOLLOWING);
    if (event.shiftKey ? active === first || active === titleRef.current : active === last || afterLast) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  }

  if (!product) return null;

  return (
    <dialog
      className="review-dialog"
      aria-labelledby={titleId}
      ref={dialogRef}
      onKeyDown={wrapTab}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="review-dialog__header">
        <h2 className="visually-hidden" id={titleId} ref={titleRef} tabIndex={-1}>{product.name} reviews</h2>
        <button
          className="review-dialog__close"
          type="button"
          aria-label="Close reviews"
          onClick={onClose}
        >
          <span aria-hidden="true">×</span>
        </button>
      </div>
      {open && <ReviewContent key={productId} catalog={catalog} productId={productId} />}
    </dialog>
  );
}
