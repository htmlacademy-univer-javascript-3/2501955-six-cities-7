import faker from 'faker';
import type { Offer } from '@six-cities/types/offer';
import type { OfferPreview } from '@six-cities/types/offer-preview';
import { OFFER_AUTHOR } from './offer-author';
import { makeOfferPreview } from './make-offer-preview';

export function makeOffer(overrides: Partial<Offer> = {}): Offer {
  const { previewImage, ...summary }: OfferPreview = makeOfferPreview();

  return {
    ...summary,
    description: faker.lorem.sentence(),
    bedrooms: 2,
    goods: ['Wi-Fi', 'Kitchen'],
    host: OFFER_AUTHOR,
    images: [previewImage],
    maxAdults: 4,
    ...overrides,
  };
}
