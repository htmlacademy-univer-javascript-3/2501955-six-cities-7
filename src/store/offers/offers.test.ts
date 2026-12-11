import { describe, expect, it } from 'vitest';
import { RequestStatus } from '@six-cities/enums/request-status';
import { makeOfferPreview } from '@six-cities/testing/mocks/make-offer-preview';
import type { OfferPreview } from '@six-cities/types/offer-preview';
import type { OffersRequest } from '@six-cities/types/offers-request';
import { fetchOffers } from './api-actions';
import { offers } from './offers';

describe('Offers reducer', () => {
  const requestId: string = 'offers-request';
  const pendingState: OffersRequest = offers.reducer(undefined, fetchOffers.pending(requestId, undefined));

  it('should start with an empty offers list and an idle request', () => {
    expect(offers.reducer(undefined, { type: 'unknown' })).toEqual({ offers: [], status: RequestStatus.Idle });
  });

  it('should mark the offers request as pending when it starts', () => {
    expect(pendingState).toEqual({ offers: [], status: RequestStatus.Pending });
  });

  it('should store the offers returned by a successful request', () => {
    const loadedOffers: OfferPreview[] = [makeOfferPreview()];

    expect(offers.reducer(pendingState, fetchOffers.fulfilled(loadedOffers, requestId, undefined))).toEqual({
      offers: loadedOffers,
      status: RequestStatus.Succeeded,
    });
  });

  it('should keep existing offers when the request fails', () => {
    const existingOffers: OfferPreview[] = [makeOfferPreview()];
    const action: ReturnType<typeof fetchOffers.rejected> = fetchOffers.rejected(new Error('Network error'), requestId, undefined);

    expect(offers.reducer({ ...pendingState, offers: existingOffers }, action)).toEqual({
      offers: existingOffers,
      status: RequestStatus.Failed,
    });
  });
});
