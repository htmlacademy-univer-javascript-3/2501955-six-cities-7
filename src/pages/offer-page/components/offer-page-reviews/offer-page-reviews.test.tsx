import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RequestStatus } from '@six-cities/enums/request-status';
import { makeCurrentOfferProcess } from '@six-cities/testing/mocks/make-current-offer-process';
import { makeOfferReview } from '@six-cities/testing/mocks/make-offer-review';
import { renderWithProviders } from '@six-cities/testing/utils/render-with-providers';
import { AUTHORIZED_USER, GUEST_USER } from '@six-cities/testing/mocks/user-state';
import type { OfferReview } from '@six-cities/types/offer-review';
import type { UserState } from '@six-cities/types/user-state';
import OfferPageReviews from './offer-page-reviews';

describe('OfferPageReviews', () => {
  const { offerId } = makeCurrentOfferProcess();

  function renderLoadedReviews(user: UserState, reviews: OfferReview[] = []): void {
    renderWithProviders(<OfferPageReviews offerId={offerId} />, {
      currentOffer: makeCurrentOfferProcess({ offerId, reviews, reviewsStatus: RequestStatus.Succeeded }),
      user,
    });
  }

  describe('Review list', () => {
    it('should show the full count and only the ten newest reviews to a guest', () => {
      const reviews: OfferReview[] = Array.from({ length: 11 }, (_item, index) => makeOfferReview({
        id: `review-${index}`,
        date: new Date(Date.UTC(2026, 9, index + 1)).toISOString(),
        comment: `Review ${index + 1}`,
      }));

      renderLoadedReviews(GUEST_USER, reviews);

      expect(screen.getByRole('heading', { name: /^Reviews\s+·\s+11$/ })).toBeVisible();
      const displayedReviews: HTMLElement[] = screen.getAllByRole('listitem');
      expect(displayedReviews).toHaveLength(10);
      displayedReviews.forEach((item, index) => {
        expect(within(item).getByText(`Review ${11 - index}`)).toBeVisible();
      });
    });
  });

  describe('Review form visibility', () => {
    it('should show the form to an authorized user with an active offer', () => {
      renderLoadedReviews(AUTHORIZED_USER);

      expect(screen.getByRole('textbox', { name: 'Your review' })).toBeVisible();
    });

    it('should not show the form to a guest', () => {
      renderLoadedReviews(GUEST_USER);

      expect(screen.queryByRole('textbox', { name: 'Your review' })).not.toBeInTheDocument();
    });
  });

  describe('Load errors', () => {
    it('should show a message when reviews cannot be fetched', () => {
      renderWithProviders(<OfferPageReviews offerId={offerId} />, {
        currentOffer: makeCurrentOfferProcess({ reviewsStatus: RequestStatus.Failed }),
      });

      expect(screen.getByRole('alert')).toHaveTextContent('Could not load reviews.');
    });
  });
});
