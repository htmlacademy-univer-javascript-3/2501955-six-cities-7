import { createSelector } from '@reduxjs/toolkit';
import type { AppState } from '../../types/app-state';
import type { CurrentOfferProcess } from '../../types/current-offer-process';
import type { OfferPreview } from '../../types/offer-preview';
import type { OfferReview } from '../../types/offer-review';

const NEAR_OFFERS_LIMIT: number = 3;
const REVIEWS_LIMIT: number = 10;

export const getCurrentOfferProcess = (state: AppState): CurrentOfferProcess | null => state.currentOffer;

export const getDisplayedNearOffers: (state: AppState) => OfferPreview[] = createSelector(
  [(state: AppState) => getCurrentOfferProcess(state)?.nearOffers],
  (nearOffers) => nearOffers?.slice(0, NEAR_OFFERS_LIMIT) ?? [],
);

export const getDisplayedReviews: (state: AppState) => OfferReview[] = createSelector(
  [(state: AppState) => getCurrentOfferProcess(state)?.reviews],
  (reviews) => reviews
    ? [...reviews].sort((a, b) => Date.parse(b.date) - Date.parse(a.date)).slice(0, REVIEWS_LIMIT)
    : [],
);
