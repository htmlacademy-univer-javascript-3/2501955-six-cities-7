import { createSelector } from '@reduxjs/toolkit';
import { AuthorizationStatus } from '../enums/authorization-status';
import type { AppState } from '../types/app-state';
import type { OfferPreview } from '../types/offer-preview';

export const getIsAuthorized = (state: AppState): boolean => state.authorizationStatus === AuthorizationStatus.Auth;
export const getCurrentCityOfferPreviews: (state: AppState) => OfferPreview[] = createSelector(
  [
    (state: AppState) => state.offersRequest.offers,
    (state: AppState) => state.currentCity
  ],
  (offers, currentCity) => offers.filter((offer) => offer.city.name === currentCity)
);
