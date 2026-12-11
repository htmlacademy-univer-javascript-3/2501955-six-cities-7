import { describe, expect, it } from 'vitest';
import { makeOfferPreview } from '@six-cities/testing/mocks/make-offer-preview';
import type { OfferPreview } from '@six-cities/types/offer-preview';
import { OffersListSortState } from '../enums/offers-list-sort-state';
import { OFFER_COMPARATORS } from './offer-comparators';

describe('Offer comparators', () => {
  const first: OfferPreview = makeOfferPreview({ id: 'first', price: 180, rating: 5 });
  const second: OfferPreview = makeOfferPreview({ id: 'second', price: 100, rating: 3 });
  const third: OfferPreview = makeOfferPreview({ id: 'third', price: 250, rating: 4 });

  it.each([
    [OffersListSortState.PriceLowToHigh, [second, first, third]],
    [OffersListSortState.PriceHighToLow, [third, first, second]],
    [OffersListSortState.TopRatedFirst, [first, third, second]],
  ] as const)('should order the offers for %s', (sortState, expected) => {
    expect([first, second, third].sort(OFFER_COMPARATORS[sortState])).toEqual(expected);
  });
});
