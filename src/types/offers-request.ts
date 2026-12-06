import type { RequestStatus } from '@six-cities/enums/request-status';
import type { OfferPreview } from './offer-preview';

export type OffersRequest = {
  offers: OfferPreview[];
  status: RequestStatus;
};
