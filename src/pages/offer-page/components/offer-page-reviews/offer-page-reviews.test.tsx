import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { RequestStatus } from '@six-cities/enums/request-status';
import { makeCurrentOffer } from '@six-cities/testing/mocks/current-offer';
import { makeOfferReview } from '@six-cities/testing/mocks/offer-review';
import { renderWithProviders } from '@six-cities/testing/utils/render-with-providers';
import { AUTHORIZED_USER, GUEST_USER } from '@six-cities/testing/mocks/user-state';
import type { CurrentOfferProcess } from '@six-cities/types/current-offer-process';
import type { OfferReview } from '@six-cities/types/offer-review';
import type { UserState } from '@six-cities/types/user-state';
import OfferPageReviews from './offer-page-reviews';

describe('OfferPageReviews', () => {
  const review: OfferReview = makeOfferReview();
  const loadedState: CurrentOfferProcess = makeCurrentOffer({ reviews: [review], reviewsStatus: RequestStatus.Succeeded });
  const offerId: string = loadedState.offerId;

  function renderLoadedReviews(user: UserState): void {
    renderWithProviders(<OfferPageReviews offerId={offerId} />, {
      currentOffer: loadedState,
      user,
    });
  }

  describe('Review list', () => {
    beforeEach(() => renderLoadedReviews(GUEST_USER));

    it('should show the total review count in the heading', () => {
      expect(screen.getByRole('heading', { name: /Reviews.*1/ })).toBeVisible();
    });

    it('should show the loaded review to a guest', () => {
      expect(screen.getByText(review.comment)).toBeVisible();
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
        currentOffer: makeCurrentOffer({ reviewsStatus: RequestStatus.Failed }),
      });

      expect(screen.getByRole('alert')).toHaveTextContent('Could not load reviews.');
    });
  });
});
