import { createSelector } from '@reduxjs/toolkit';
import type { CityName } from '../../enums/city-name';
import { RequestStatus } from '../../enums/request-status';
import type { AppState } from '../../types/app-state';
import type { FavoriteOfferGroup } from '../../types/favorite-offer-group';
import type { OfferPreview } from '../../types/offer-preview';
import { getIsAuthorized } from '../user/selectors';

const getFavoriteOffers = (state: AppState): OfferPreview[] => state.favorites.offers;

const getFavoriteOfferIds = createSelector(
  [getFavoriteOffers],
  (offers) => new Set(offers.map(({ id }) => id)),
);

export const getFavoritesStatus = (state: AppState): RequestStatus => state.favorites.status;
export const getFavoritesCount = (state: AppState): number => getFavoriteOffers(state).length;
export const getIsFavoritesEmpty = (state: AppState): boolean =>
  getFavoritesStatus(state) === RequestStatus.Succeeded &&
  getFavoritesCount(state) === 0;
export const getIsFavorite = (state: AppState, offerId: string): boolean => getFavoriteOfferIds(state).has(offerId);
export const getFavoriteChangeRequestId = (state: AppState, offerId: string): string | undefined =>
  state.favorites.changeRequestIds[offerId];
export const getHasPendingFavoriteChanges = (state: AppState): boolean =>
  Object.keys(state.favorites.changeRequestIds).length > 0;

export const getCanChangeFavoriteStatus = (
  state: AppState,
  offerId: string,
): boolean => {
  const status: RequestStatus = getFavoritesStatus(state);
  return (
    getIsAuthorized(state) &&
    (status === RequestStatus.Succeeded || status === RequestStatus.Failed) &&
    getFavoriteChangeRequestId(state, offerId) === undefined
  );
};

export const getFavoritesByCity: (state: AppState) => FavoriteOfferGroup[] = createSelector(
  [getFavoriteOffers],
  (offers) => {
    const groups: Map<CityName, FavoriteOfferGroup> = new Map();
    offers.forEach((offer) => {
      const cityName: CityName = offer.city.name;
      const group: FavoriteOfferGroup | undefined = groups.get(cityName);
      if (group) {
        group.offers.push(offer);
      } else {
        groups.set(cityName, { cityName, offers: [offer] });
      }
    });

    return [...groups.values()];
  }
);
