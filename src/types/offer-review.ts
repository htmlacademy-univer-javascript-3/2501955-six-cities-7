import type { OfferAuthor } from './offer-author';

export type OfferReview = {
  id: string;
  date: string;
  user: OfferAuthor;
  comment: string;
  rating: number;
};
