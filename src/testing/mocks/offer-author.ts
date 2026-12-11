import faker from 'faker';
import type { OfferAuthor } from '@six-cities/types/offer-author';

export const OFFER_AUTHOR: OfferAuthor = {
  name: faker.name.findName(),
  avatarUrl: '/img/avatar-angelina.jpg',
  isPro: true,
};
