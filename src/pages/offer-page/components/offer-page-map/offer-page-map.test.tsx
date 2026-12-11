import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { makeCurrentOfferProcess } from '@six-cities/testing/mocks/make-current-offer-process';
import { makeOffer } from '@six-cities/testing/mocks/make-offer';
import { makeOfferPreview } from '@six-cities/testing/mocks/make-offer-preview';
import { getOfferMapMarkers } from '@six-cities/testing/utils/get-offer-map-markers';
import { renderWithProviders } from '@six-cities/testing/utils/render-with-providers';
import type { Offer } from '@six-cities/types/offer';
import type { OfferPreview } from '@six-cities/types/offer-preview';
import OfferPageMap from './offer-page-map';

describe('OfferPageMap', () => {
  const offer: Offer = makeOffer();
  const nearOffers: OfferPreview[] = [makeOfferPreview({ id: 'nearby-offer' })];
  beforeEach(() => {
    renderWithProviders(<OfferPageMap offer={offer} />, {
      currentOffer: makeCurrentOfferProcess({ nearOffers }),
    });
  });

  it('should show markers for the current offer and nearby offers on the offer map', () => {
    expect(screen.getByTestId('offers-map')).toHaveClass('offer__map');
    expect(getOfferMapMarkers()).toHaveLength(2);
  });

  it('should highlight the current offer marker only', () => {
    expect(getOfferMapMarkers().map((marker) => marker.getAttribute('src')))
      .toEqual(['img/pin-active.svg', 'img/pin.svg']);
  });
});
