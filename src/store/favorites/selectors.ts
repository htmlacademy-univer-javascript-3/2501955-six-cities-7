import { createSelector } from '@reduxjs/toolkit';
import type { CityName } from '../../enums/city-name';
import { RequestStatus } from '../../enums/request-status';
import type { AppState } from '../../types/app-state';
import type { OfferPreview } from '../../types/offer-preview';

export type OffersByCity = Partial<Record<CityName, OfferPreview[]>>;

const getFavoriteOffers = (state: AppState): OfferPreview[] => state.favorites.offers;

export const getFavoritesStatus = (state: AppState): RequestStatus => state.favorites.status;
export const getFavoritesCount = (state: AppState): number => getFavoriteOffers(state).length;
export const getIsFavoritesEmpty = (state: AppState): boolean =>
  getFavoritesStatus(state) === RequestStatus.Succeeded && getFavoritesCount(state) === 0;

export const getFavoritesByCity: (state: AppState) => OffersByCity = createSelector(
  [getFavoriteOffers],
  (offers) => offers.reduce<OffersByCity>((result, offer) => {
    const cityName: CityName = offer.city.name;
    (result[cityName] ??= []).push(offer);
    return result;
  }, {}),
);
