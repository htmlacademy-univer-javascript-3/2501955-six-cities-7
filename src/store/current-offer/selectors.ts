import { createSelector } from '@reduxjs/toolkit';
import { RequestStatus } from '@six-cities/enums/request-status';
import type { AppState } from '@six-cities/types/app-state';
import type { Offer } from '@six-cities/types/offer';
import type { OfferPreview } from '@six-cities/types/offer-preview';
import type { OfferReview } from '@six-cities/types/offer-review';

const NEAR_OFFERS_LIMIT: number = 3;
const REVIEWS_LIMIT: number = 10;

const getNearOffers = (state: AppState): OfferPreview[] | undefined => state.currentOffer?.nearOffers;
const getReviews = (state: AppState): OfferReview[] | undefined => state.currentOffer?.reviews;

export const getCurrentOffer = (state: AppState): Offer | null => state.currentOffer?.offer ?? null;
export const getCurrentOfferId = (state: AppState): string | undefined => state.currentOffer?.offerId;
export const getCurrentOfferRequestId = (state: AppState): string | undefined => state.currentOffer?.requestId;
export const getCurrentOfferStatus = (state: AppState): RequestStatus => state.currentOffer?.status ?? RequestStatus.Idle;
export const getNearOffersStatus = (state: AppState): RequestStatus => state.currentOffer?.nearOffersStatus ?? RequestStatus.Idle;
export const getReviewsStatus = (state: AppState): RequestStatus => state.currentOffer?.reviewsStatus ?? RequestStatus.Idle;
export const getReviewsCount = (state: AppState): number => getReviews(state)?.length ?? 0;

export const getDisplayedNearOffers: (state: AppState) => OfferPreview[] = createSelector(
  [getNearOffers],
  (nearOffers) => nearOffers?.slice(0, NEAR_OFFERS_LIMIT) ?? [],
);

export const getDisplayedReviews: (state: AppState) => OfferReview[] = createSelector(
  [getReviews],
  (reviews) => reviews
    ? [...reviews].sort((a, b) => Date.parse(b.date) - Date.parse(a.date)).slice(0, REVIEWS_LIMIT)
    : [],
);
