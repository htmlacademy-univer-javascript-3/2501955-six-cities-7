import type { Offer } from './offer';

export type OfferPreview = Pick<
  Offer,
  | 'id'
  | 'title'
  | 'type'
  | 'price'
  | 'city'
  | 'location'
  | 'isFavorite'
  | 'isPremium'
  | 'rating'
> & {
  previewImage: string;
};
