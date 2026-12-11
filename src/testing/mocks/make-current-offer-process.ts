import { RequestStatus } from '@six-cities/enums/request-status';
import type { CurrentOfferProcess } from '@six-cities/types/current-offer-process';

export function makeCurrentOfferProcess(overrides: Partial<CurrentOfferProcess> = {}): CurrentOfferProcess {
  return {
    offerId: 'offer-1',
    requestId: 'offer-request',
    status: RequestStatus.Pending,
    offer: null,
    nearOffers: [],
    nearOffersStatus: RequestStatus.Pending,
    reviews: [],
    reviewsStatus: RequestStatus.Pending,
    ...overrides,
  };
}
