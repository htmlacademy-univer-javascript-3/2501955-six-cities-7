import type { AuthorizationStatus } from '../enums/authorization-status';
import type { CityName } from '../enums/city-name';
import type { store } from '../store';
import type { Offer } from './offer';
import type { OfferPreview } from './offer-preview';
import type { OfferReview } from './offer-review';

export type AppState = {
  authorizationStatus: AuthorizationStatus;
  currentCity: CityName;
  favorites: OfferPreview[];
  offers: OfferPreview[];
  currentOffer: Offer | null;
  nearOffers: OfferPreview[];
  reviews: OfferReview[];
};
export type AppDispatch = typeof store.dispatch;
