import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { AppRoute } from '@six-cities/enums/app-route';
import { RequestStatus } from '@six-cities/enums/request-status';
import { makeCurrentOfferProcess } from '@six-cities/testing/mocks/make-current-offer-process';
import { makeOfferPreview } from '@six-cities/testing/mocks/make-offer-preview';
import { renderWithProviders } from '@six-cities/testing/utils/render-with-providers';
import type { OfferPreview } from '@six-cities/types/offer-preview';
import OfferPageNearOffers from './offer-page-near-offers';

describe('OfferPageNearOffers', () => {
  describe('Loaded offers', () => {
    const offer: OfferPreview = makeOfferPreview({ id: 'nearby-offer' });

    beforeEach(() => {
      renderWithProviders(<OfferPageNearOffers />, {
        currentOffer: makeCurrentOfferProcess({ nearOffers: [offer], nearOffersStatus: RequestStatus.Succeeded }),
      });
    });

    it('should show the nearby-offers section heading', () => {
      expect(screen.getByRole('heading', { name: 'Other places in the neighbourhood' })).toBeVisible();
    });

    it('should link the nearby offer to its details', () => {
      expect(screen.getByRole('link', { name: offer.title })).toHaveAttribute('href', `${AppRoute.Offer}/${offer.id}`);
    });
  });

  describe('Load errors', () => {
    it('should show an error if nearby offers fail to load', () => {
      renderWithProviders(<OfferPageNearOffers />, {
        currentOffer: makeCurrentOfferProcess({ nearOffersStatus: RequestStatus.Failed }),
      });

      expect(screen.getByRole('alert')).toHaveTextContent('Could not load nearby offers.');
    });
  });
});
