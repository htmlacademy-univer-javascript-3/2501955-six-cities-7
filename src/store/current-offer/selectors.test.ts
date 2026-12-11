import { beforeEach, describe, expect, it } from 'vitest';
import { RequestStatus } from '@six-cities/enums/request-status';
import { makeAppState } from '@six-cities/testing/mocks/make-app-state';
import { makeCurrentOfferProcess } from '@six-cities/testing/mocks/make-current-offer-process';
import { makeOffer } from '@six-cities/testing/mocks/make-offer';
import { makeOfferPreview } from '@six-cities/testing/mocks/make-offer-preview';
import { makeOfferReview } from '@six-cities/testing/mocks/make-offer-review';
import type { AppState } from '@six-cities/types/app-state';
import type { Offer } from '@six-cities/types/offer';
import type { OfferPreview } from '@six-cities/types/offer-preview';
import type { OfferReview } from '@six-cities/types/offer-review';
import {
  getCurrentOffer,
  getCurrentOfferId,
  getCurrentOfferRequestId,
  getCurrentOfferStatus,
  getDisplayedNearOffers,
  getDisplayedReviews,
  getNearOffersStatus,
  getReviewsCount,
  getReviewsStatus,
} from './selectors';

describe('Current offer selectors', () => {
  const offerId: string = 'selected-offer';
  const requestId: string = 'active-request';
  const offer: Offer = makeOffer({ id: offerId });
  const reviewsCount: number = 12;
  let state: AppState;

  beforeEach(() => {
    state = makeAppState();
  });

  describe('getCurrentOffer', () => {
    it('should return null without an active offer', () => {
      expect(getCurrentOffer(state)).toBeNull();
    });

    it('should return the loaded offer', () => {
      state.currentOffer = makeCurrentOfferProcess({ offer });

      expect(getCurrentOffer(state)).toEqual(offer);
    });
  });

  describe('getCurrentOfferId', () => {
    it('should return undefined without an active offer', () => {
      expect(getCurrentOfferId(state)).toBeUndefined();
    });

    it('should return the active offer ID', () => {
      state.currentOffer = makeCurrentOfferProcess({ offerId });

      expect(getCurrentOfferId(state)).toBe(offerId);
    });
  });

  describe('getCurrentOfferRequestId', () => {
    it('should return undefined without an active request', () => {
      expect(getCurrentOfferRequestId(state)).toBeUndefined();
    });

    it('should return the active request ID', () => {
      state.currentOffer = makeCurrentOfferProcess({ requestId });

      expect(getCurrentOfferRequestId(state)).toBe(requestId);
    });
  });

  describe('getCurrentOfferStatus', () => {
    it('should default to idle', () => {
      expect(getCurrentOfferStatus(state)).toBe(RequestStatus.Idle);
    });

    it('should return the status of the active offer', () => {
      state.currentOffer = makeCurrentOfferProcess({ status: RequestStatus.Succeeded });

      expect(getCurrentOfferStatus(state)).toBe(RequestStatus.Succeeded);
    });
  });

  describe('getNearOffersStatus', () => {
    it('should default to idle', () => {
      expect(getNearOffersStatus(state)).toBe(RequestStatus.Idle);
    });

    it('should return the status of the nearby-offers request', () => {
      state.currentOffer = makeCurrentOfferProcess({ nearOffersStatus: RequestStatus.Failed });

      expect(getNearOffersStatus(state)).toBe(RequestStatus.Failed);
    });
  });

  describe('getReviewsStatus', () => {
    it('should default to idle', () => {
      expect(getReviewsStatus(state)).toBe(RequestStatus.Idle);
    });

    it('should return the status of the reviews request', () => {
      state.currentOffer = makeCurrentOfferProcess({ reviewsStatus: RequestStatus.Succeeded });

      expect(getReviewsStatus(state)).toBe(RequestStatus.Succeeded);
    });
  });

  describe('getReviewsCount', () => {
    it('should return zero without an active offer', () => {
      expect(getReviewsCount(state)).toBe(0);
    });

    it('should count all reviews, including those outside the display limit', () => {
      state.currentOffer = makeCurrentOfferProcess({
        reviews: Array.from({ length: reviewsCount }, (_item, index) => makeOfferReview({ id: `review-${index}` })),
      });

      expect(getReviewsCount(state)).toBe(reviewsCount);
    });
  });

  describe('getDisplayedNearOffers', () => {
    it('should return an empty list without an active offer', () => {
      expect(getDisplayedNearOffers(state)).toEqual([]);
    });

    it('should display the first three nearby offers in server order', () => {
      const offers: OfferPreview[] = Array.from({ length: 4 }, (_item, index) => makeOfferPreview({ id: `nearby-${index}` }));
      state.currentOffer = makeCurrentOfferProcess({ nearOffers: offers });

      expect(getDisplayedNearOffers(state)).toEqual(offers.slice(0, 3));
    });
  });

  describe('getDisplayedReviews', () => {
    let reviews: OfferReview[];

    beforeEach(() => {
      reviews = Array.from({ length: reviewsCount }, (_item, month) => makeOfferReview({
        id: `review-${month}`,
        date: new Date(Date.UTC(2026, month, 10)).toISOString(),
      }));
    });

    it('should return an empty list without an active offer', () => {
      expect(getDisplayedReviews(state)).toEqual([]);
    });

    it('should display the ten newest reviews first', () => {
      state.currentOffer = makeCurrentOfferProcess({ reviews });
      const newestReviews: OfferReview[] = reviews.slice(2).reverse();

      expect(getDisplayedReviews(state)).toEqual(newestReviews);
    });

    it('should not reorder the stored reviews', () => {
      state.currentOffer = makeCurrentOfferProcess({ reviews });
      const originalOrder: OfferReview[] = [...reviews];

      getDisplayedReviews(state);

      expect(state.currentOffer.reviews).toEqual(originalOrder);
    });
  });
});
