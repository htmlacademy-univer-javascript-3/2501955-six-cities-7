import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { makeOfferReview } from '@six-cities/testing/mocks/make-offer-review';
import type { OfferReview } from '@six-cities/types/offer-review';
import OfferPageReview from './offer-page-review';

describe('OfferPageReview', () => {
  const review: OfferReview = makeOfferReview({ rating: 3 });

  beforeEach(() => {
    render(<ul><OfferPageReview review={review} /></ul>);
  });

  it('should render the author avatar', () => {
    expect(screen.getByRole('img', { name: 'Reviews avatar' })).toHaveAttribute('src', review.user.avatarUrl);
  });

  it('should render the author name', () => {
    expect(screen.getByText(review.user.name)).toBeVisible();
  });

  it('should render the review text', () => {
    expect(screen.getByText(review.comment)).toBeVisible();
  });

  it('should render the rating', () => {
    expect(screen.getByTestId('rating-fill')).toHaveStyle({ width: '60%' });
  });

  it('should format the review date as month and year', () => {
    expect(screen.getByText('December 2026')).toHaveAttribute('datetime', review.date);
  });
});
