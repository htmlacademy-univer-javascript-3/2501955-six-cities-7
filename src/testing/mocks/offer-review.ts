import faker from 'faker';
import type { OfferReview } from '@six-cities/types/offer-review';
import { OFFER_AUTHOR } from './offer-author';

export function makeOfferReview(overrides: Partial<OfferReview> = {}): OfferReview {
  return {
    id: 'review-1',
    date: '2026-12-10T12:00:00.000Z',
    user: OFFER_AUTHOR,
    comment: faker.lorem.sentence(10),
    rating: 5,
    ...overrides,
  };
}
