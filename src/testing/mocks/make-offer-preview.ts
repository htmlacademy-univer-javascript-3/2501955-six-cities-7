import faker from 'faker';
import { CityName } from '@six-cities/enums/city-name';
import type { OfferLocation } from '@six-cities/types/offer-location';
import type { OfferPreview } from '@six-cities/types/offer-preview';

const LOCATION: OfferLocation = { latitude: 48.8566, longitude: 2.3522, zoom: 12 };

export function makeOfferPreview(overrides: Partial<OfferPreview> = {}): OfferPreview {
  return {
    id: 'offer-1',
    title: faker.lorem.words(5),
    type: 'apartment',
    price: faker.datatype.number({ min: 70, max: 200 }),
    city: { name: CityName.Paris, location: LOCATION },
    location: LOCATION,
    isPremium: false,
    rating: 4,
    previewImage: '/img/apartment-01.jpg',
    ...overrides,
  };
}
