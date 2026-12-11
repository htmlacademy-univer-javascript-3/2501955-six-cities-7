import { describe, expect, it } from 'vitest';
import { RequestStatus } from '@six-cities/enums/request-status';
import { makeCurrentOfferProcess } from '@six-cities/testing/mocks/make-current-offer-process';
import { makeOffer } from '@six-cities/testing/mocks/make-offer';
import { makeOfferPreview } from '@six-cities/testing/mocks/make-offer-preview';
import { makeOfferReview } from '@six-cities/testing/mocks/make-offer-review';
import type { OfferQuery } from '@six-cities/types/offer-query';
import type { PostReviewQuery } from '@six-cities/types/post-review-query';
import type { CurrentOfferProcess } from '@six-cities/types/current-offer-process';
import type { Offer } from '@six-cities/types/offer';
import type { OfferPreview } from '@six-cities/types/offer-preview';
import type { OfferReview } from '@six-cities/types/offer-review';
import { fetchCurrentOffer, fetchNearOffers, fetchReviews, postReview } from './api-actions';
import { currentOffer, dropCurrentOffer } from './current-offer';

describe('Current offer reducer', () => {
  const offer: Offer = makeOffer();
  const review: OfferReview = makeOfferReview();
  const query: OfferQuery = { offerId: offer.id, requestId: 'current-page' };
  const reviewQuery: PostReviewQuery = { ...query, comment: review.comment, rating: review.rating };
  const oldQuery: OfferQuery = { offerId: 'previous-offer', requestId: 'previous-page' };
  const nearOffers: OfferPreview[] = [makeOfferPreview({ id: 'nearby-offer' })];
  const pendingState: CurrentOfferProcess = makeCurrentOfferProcess(query);
  const error: Error = new Error('Request failed');

  describe('Offer details', () => {
    it('should start without an active offer request', () => {
      expect(currentOffer.reducer(undefined, { type: 'unknown' })).toBeNull();
    });

    it('should reset the details, nearby offers and reviews when another offer starts loading', () => {
      const previousState: CurrentOfferProcess = makeCurrentOfferProcess({
        ...query,
        status: RequestStatus.Succeeded,
        offer,
        nearOffers,
        nearOffersStatus: RequestStatus.Succeeded,
        reviews: [review],
        reviewsStatus: RequestStatus.Succeeded,
      });
      const state: CurrentOfferProcess | null = currentOffer.reducer(
        previousState,
        fetchCurrentOffer.pending(oldQuery.requestId, oldQuery.offerId),
      );

      expect(state).toEqual({
        ...oldQuery,
        offer: null,
        status: RequestStatus.Pending,
        nearOffers: [],
        nearOffersStatus: RequestStatus.Pending,
        reviews: [],
        reviewsStatus: RequestStatus.Pending,
      });
    });

    it('should store the returned offer details', () => {
      const action: ReturnType<typeof fetchCurrentOffer.fulfilled> = fetchCurrentOffer.fulfilled(offer, query.requestId, query.offerId);

      expect(currentOffer.reducer(pendingState, action)).toMatchObject({ offer, status: RequestStatus.Succeeded });
    });

    it('should clear the details for the active request', () => {
      expect(currentOffer.reducer(pendingState, dropCurrentOffer(query.requestId))).toBeNull();
    });
  });

  describe('Request isolation', () => {
    it.each([
      ['offer details', fetchCurrentOffer.rejected(error, query.requestId, query.offerId), 'status'],
      ['nearby offers', fetchNearOffers.rejected(error, 'nearby-request', query), 'nearOffersStatus'],
      ['reviews', fetchReviews.rejected(error, 'reviews-request', query), 'reviewsStatus'],
    ])('should mark %s as failed without modifying other fields', (_resource, action, field) => {
      expect(currentOffer.reducer(pendingState, action)).toEqual({ ...pendingState, [field]: RequestStatus.Failed });
    });

    it.each([
      ['offer response', fetchCurrentOffer.fulfilled(offer, oldQuery.requestId, oldQuery.offerId)],
      ['offer error', fetchCurrentOffer.rejected(error, oldQuery.requestId, oldQuery.offerId)],
      ['nearby offers response', fetchNearOffers.fulfilled(nearOffers, 'nearby-request', oldQuery)],
      ['nearby offers error', fetchNearOffers.rejected(error, 'nearby-request', oldQuery)],
      ['reviews response', fetchReviews.fulfilled([review], 'reviews-request', oldQuery)],
      ['reviews error', fetchReviews.rejected(error, 'reviews-request', oldQuery)],
      ['posted review', postReview.fulfilled(review, 'post-request', { ...reviewQuery, ...oldQuery })],
      ['cleanup', dropCurrentOffer(oldQuery.requestId)],
    ])('should not change the active offer when a stale request sends %s', (_resource, action) => {
      expect(currentOffer.reducer(pendingState, action)).toBe(pendingState);
    });
  });

  describe('Nearby offers', () => {
    it('should store nearby offers for the active request', () => {
      const action: ReturnType<typeof fetchNearOffers.fulfilled> = fetchNearOffers.fulfilled(nearOffers, 'nearby-request', query);

      expect(currentOffer.reducer(pendingState, action)).toMatchObject({
        nearOffers,
        nearOffersStatus: RequestStatus.Succeeded,
      });
    });
  });

  describe('Reviews', () => {
    const olderReview: OfferReview = makeOfferReview({ id: 'older-review', date: '2026-11-10T12:00:00.000Z' });

    it.each([
      ['contains it', [review], [review]],
      ['omits it', [olderReview], [olderReview, review]],
    ])('should preserve a posted review once when the initial response %s', (_scenario, received, expected) => {
      const state: CurrentOfferProcess | null = currentOffer.reducer(
        pendingState,
        postReview.fulfilled(review, 'post-request', reviewQuery),
      );

      expect(currentOffer.reducer(state, fetchReviews.fulfilled(received, 'reviews-request', query))).toMatchObject({
        reviews: expected,
        reviewsStatus: RequestStatus.Succeeded,
      });
    });

    it('should not append a review that is already in the list', () => {
      const action: ReturnType<typeof postReview.fulfilled> = postReview.fulfilled(review, 'post-request', reviewQuery);
      const state: CurrentOfferProcess = makeCurrentOfferProcess({ ...query, reviews: [review] });

      expect(currentOffer.reducer(state, action)).toBe(state);
    });
  });
});
