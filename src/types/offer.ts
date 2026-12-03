import type { OfferAuthor } from './offer-author';
import type { OfferCity } from './offer-city';
import type { OfferLocation } from './offer-location';

export type Offer = {
  id: string;
  title: string;
  type: 'apartment' | 'room' | 'house' | 'hotel';
  price: number;
  city: OfferCity;
  location: OfferLocation;
  isPremium: boolean;
  rating: number;
  description: string;
  bedrooms: number;
  goods: string[];
  host: OfferAuthor;
  images: string[];
  maxAdults: number;
  isFavorite?: boolean;
};
