import { StatusCodes } from 'http-status-codes';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { APIRoute } from '@six-cities/enums/api-route';
import { makeOfferPreview } from '@six-cities/testing/mocks/make-offer-preview';
import { createTestStore, type TestStoreContext } from '@six-cities/testing/utils/create-test-store';
import type { OfferPreview } from '@six-cities/types/offer-preview';
import { fetchOffers } from './api-actions';

type FetchOffersRequest = ReturnType<ReturnType<typeof fetchOffers>>;

describe('Offers async actions', () => {
  describe('fetchOffers', () => {
    let context: TestStoreContext;

    beforeEach(() => {
      context = createTestStore();
    });

    afterEach(() => {
      context.mockApi.restore();
    });

    it('should return the offers from the server', async () => {
      const { store, mockApi } = context;
      const offers: OfferPreview[] = [makeOfferPreview()];
      mockApi.onGet(APIRoute.Offers).reply(StatusCodes.OK, offers);

      const request: FetchOffersRequest = store.dispatch(fetchOffers());

      await expect(request.unwrap()).resolves.toEqual(offers);
    });

    it('should reject with the network error when loading offers fails', async () => {
      const { store, mockApi } = context;
      mockApi.onGet(APIRoute.Offers).networkError();

      const result: Awaited<FetchOffersRequest> = await store.dispatch(fetchOffers());

      expect(result).toMatchObject({ error: { message: 'Network Error' } });
    });
  });
});
