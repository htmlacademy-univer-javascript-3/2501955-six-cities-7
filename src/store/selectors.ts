import { createSelector } from '@reduxjs/toolkit';
import { AuthorizationStatus } from '../enums/authorization-status';
import { RequestStatus } from '../enums/request-status';
import type { AppState } from '../types/app-state';
import type { OfferPreview } from '../types/offer-preview';

export const getIsAuthorized = ({ authorizationStatus }: AppState): boolean => authorizationStatus === AuthorizationStatus.Auth;
export const getIsFavoritesEmpty = ({ favoritesRequest }: AppState): boolean =>
  favoritesRequest.status === RequestStatus.Succeeded &&
  !favoritesRequest.offers.length;
export const getCurrentCityOfferPreviews: (state: AppState) => OfferPreview[] = createSelector(
  [
    (state: AppState) => state.offersRequest.offers,
    (state: AppState) => state.currentCity
  ],
  (offers, currentCity) => offers.filter((offer) => offer.city.name === currentCity)
);
