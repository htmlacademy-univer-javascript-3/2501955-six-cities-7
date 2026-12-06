import type { RequestStatus } from '@six-cities/enums/request-status';
import type { Offer } from './offer';
import type { OfferPreview } from './offer-preview';
import type { OfferReview } from './offer-review';

export type CurrentOfferProcess = {
  offerId: string;
  requestId: string;
  offer: Offer | null;
  status: RequestStatus;
  nearOffers: OfferPreview[];
  nearOffersStatus: RequestStatus;
  reviews: OfferReview[];
  reviewsStatus: RequestStatus;
};
