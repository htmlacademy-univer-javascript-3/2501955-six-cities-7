import { describe, expect, it } from 'vitest';
import { CityName } from '@six-cities/enums/city-name';
import { RequestStatus } from '@six-cities/enums/request-status';
import { makeAppState } from '@six-cities/testing/mocks/make-app-state';
import { makeOfferPreview } from '@six-cities/testing/mocks/make-offer-preview';
import type { AppState } from '@six-cities/types/app-state';
import type { OfferPreview } from '@six-cities/types/offer-preview';
import { getCurrentCityOfferPreviews, getOffersStatus } from './selectors';

describe('Offers selectors', () => {
  describe('getCurrentCityOfferPreviews', () => {
    const first: OfferPreview = makeOfferPreview();
    const second: OfferPreview = makeOfferPreview({ id: 'offer-2', price: 70 });
    const otherCity: OfferPreview = makeOfferPreview({ id: 'offer-3', city: { ...first.city, name: CityName.Cologne } });

    it.each([
      [CityName.Paris, [first, second]],
      [CityName.Cologne, [otherCity]],
      [CityName.Hamburg, []],
    ])('should return the offers for %s in server order', (currentCity, expected) => {
      const state: AppState = makeAppState({
        app: { currentCity },
        offers: { offers: [first, otherCity, second], status: RequestStatus.Succeeded },
      });

      expect(getCurrentCityOfferPreviews(state)).toEqual(expected);
    });
  });

  describe('getOffersStatus', () => {
    it('should return the offers request status', () => {
      const state: AppState = makeAppState({ offers: { offers: [], status: RequestStatus.Pending } });

      expect(getOffersStatus(state)).toBe(RequestStatus.Pending);
    });
  });
});
