import type { Action, Middleware } from '@reduxjs/toolkit';
import { StatusCodes } from 'http-status-codes';
import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import browserHistory from '@six-cities/constants/browser-history';
import { APIRoute } from '@six-cities/enums/api-route';
import { AppRoute } from '@six-cities/enums/app-route';
import { makeCurrentOfferProcess } from '@six-cities/testing/mocks/make-current-offer-process';
import { makeOffer } from '@six-cities/testing/mocks/make-offer';
import { makeOfferPreview } from '@six-cities/testing/mocks/make-offer-preview';
import { makeOfferReview } from '@six-cities/testing/mocks/make-offer-review';
import { createDeferredPromise } from '@six-cities/testing/utils/create-deferred-promise';
import { createTestStore, type TestStoreContext } from '@six-cities/testing/utils/create-test-store';
import type { OfferQuery } from '@six-cities/types/offer-query';
import type { CurrentOfferProcess } from '@six-cities/types/current-offer-process';
import type { Offer } from '@six-cities/types/offer';
import type { OfferPreview } from '@six-cities/types/offer-preview';
import type { OfferReview } from '@six-cities/types/offer-review';
import { redirectToRoute } from '../app/actions';
import { fetchCurrentOffer, fetchNearOffers, fetchReviews, postReview } from './api-actions';

type FetchCurrentOfferRequest = ReturnType<ReturnType<typeof fetchCurrentOffer>>;

describe('Current offer async actions', () => {
  const offer: Offer = makeOffer({ id: 'offer/1' });
  const offerPath: string = `${APIRoute.Offers}/offer%2F1`;
  const nearbyPath: string = `${offerPath}/nearby`;
  const commentsPath: string = `${APIRoute.Comments}/offer%2F1`;
  const activeOffer: CurrentOfferProcess = makeCurrentOfferProcess({ offerId: offer.id });
  const query: OfferQuery = { offerId: offer.id, requestId: activeOffer.requestId };
  const review: OfferReview = makeOfferReview();
  const reviewData: Pick<OfferReview, 'comment' | 'rating'> = { comment: review.comment, rating: review.rating };
  const nearOffers: OfferPreview[] = [makeOfferPreview({ id: 'nearby-offer' })];
  const serverErrorMessage: string = 'Request failed with status code 500';
  const onRedirect: Mock<[AppRoute], void> = vi.fn();
  const recordRedirects: Middleware = () => (next) => (action: Action): unknown => {
    if (redirectToRoute.match(action)) {
      onRedirect(action.payload);
    }
    const result: unknown = next(action);
    return result;
  };
  let context: TestStoreContext;

  beforeEach(() => {
    context = createTestStore({ currentOffer: activeOffer }, [recordRedirects]);
  });

  afterEach(() => {
    context.mockApi.restore();
    vi.restoreAllMocks();
  });

  describe('fetchCurrentOffer', () => {
    it('should load the offer identified by the encoded URL parameter', async () => {
      const { mockApi, store } = context;
      mockApi.onGet(offerPath).reply(StatusCodes.OK, offer);

      await expect(store.dispatch(fetchCurrentOffer(offer.id)).unwrap()).resolves.toEqual(offer);
    });

    it('should request a redirect to 404 when the current offer does not exist', async () => {
      const { mockApi, store } = context;
      mockApi.onGet(offerPath).reply(StatusCodes.NOT_FOUND);

      await store.dispatch(fetchCurrentOffer(offer.id));

      expect(onRedirect).toHaveBeenCalledTimes(1);
      expect(onRedirect).toHaveBeenCalledWith(AppRoute.NotFound);
    });

    it('should reject with the server error on HTTP 500', async () => {
      const { mockApi, store } = context;
      mockApi.onGet(offerPath).reply(StatusCodes.INTERNAL_SERVER_ERROR);

      await expect(store.dispatch(fetchCurrentOffer(offer.id)).unwrap())
        .rejects.toMatchObject({ message: serverErrorMessage });
    });

    it('should not request a redirect after an HTTP 500 response', async () => {
      const { mockApi, store } = context;
      mockApi.onGet(offerPath).reply(StatusCodes.INTERNAL_SERVER_ERROR);

      await store.dispatch(fetchCurrentOffer(offer.id));

      expect(onRedirect).not.toHaveBeenCalled();
    });

    it('should not redirect after a 404 for a previous offer request', async () => {
      const { mockApi, store } = context;
      mockApi.onGet(offerPath).reply(StatusCodes.NOT_FOUND);

      const request: FetchCurrentOfferRequest = store.dispatch(fetchCurrentOffer(offer.id));
      store.dispatch(fetchCurrentOffer.pending('new-page', 'another-offer'));
      await request;

      expect(onRedirect).not.toHaveBeenCalled();
    });

    it('should not redirect when a 404 arrives after navigation to another page', async () => {
      const { mockApi, store } = context;
      const response: ReturnType<typeof createDeferredPromise<[StatusCodes]>> = createDeferredPromise();
      mockApi.onGet(offerPath).reply(() => response.promise);

      const request: FetchCurrentOfferRequest = store.dispatch(fetchCurrentOffer(offer.id));
      vi.spyOn(browserHistory, 'location', 'get').mockReturnValue({ ...browserHistory.location, key: 'next-location' });
      response.resolve([StatusCodes.NOT_FOUND]);

      await expect(request.unwrap()).rejects.toMatchObject({ message: 'Request failed with status code 404' });
      expect(onRedirect).not.toHaveBeenCalled();
    });
  });

  describe('fetchNearOffers', () => {
    it('should return nearby offers for the requested offer', async () => {
      const { mockApi, store } = context;
      mockApi.onGet(nearbyPath).reply(StatusCodes.OK, nearOffers);

      await expect(store.dispatch(fetchNearOffers(query)).unwrap()).resolves.toEqual(nearOffers);
    });

    it('should reject a nearby-offers request with the server error', async () => {
      const { mockApi, store } = context;
      mockApi.onGet(nearbyPath).reply(StatusCodes.INTERNAL_SERVER_ERROR);

      await expect(store.dispatch(fetchNearOffers(query)).unwrap()).rejects.toMatchObject({ message: serverErrorMessage });
    });
  });

  describe('fetchReviews', () => {
    it('should return reviews for the requested offer', async () => {
      const { mockApi, store } = context;
      mockApi.onGet(commentsPath).reply(StatusCodes.OK, [review]);

      await expect(store.dispatch(fetchReviews(query)).unwrap()).resolves.toEqual([review]);
    });

    it('should reject a reviews request with the server error', async () => {
      const { mockApi, store } = context;
      mockApi.onGet(commentsPath).reply(StatusCodes.INTERNAL_SERVER_ERROR);

      await expect(store.dispatch(fetchReviews(query)).unwrap()).rejects.toMatchObject({ message: serverErrorMessage });
    });
  });

  describe('postReview', () => {
    it('should send the comment and rating and return the posted review', async () => {
      const { mockApi, store } = context;
      mockApi.onPost(commentsPath, reviewData).reply(StatusCodes.CREATED, review);

      await expect(store.dispatch(postReview({ ...query, ...reviewData })).unwrap()).resolves.toEqual(review);
    });

    it('should reject a submission when the server returns HTTP 400', async () => {
      const { mockApi, store } = context;
      mockApi.onPost(commentsPath, reviewData).reply(StatusCodes.BAD_REQUEST);

      await expect(store.dispatch(postReview({ ...query, ...reviewData })).unwrap())
        .rejects.toMatchObject({ message: 'Request failed with status code 400' });
    });
  });
});
