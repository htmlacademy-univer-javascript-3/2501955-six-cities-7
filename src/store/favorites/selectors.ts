import { createSelector } from '@reduxjs/toolkit';
import type { CityName } from '../../enums/city-name';
import { RequestStatus } from '../../enums/request-status';
import type { AppState } from '../../types/app-state';
import type { FavoriteOfferGroup } from '../../types/favorite-offer-group';
import type { OfferPreview } from '../../types/offer-preview';

const getFavoriteOffers = (state: AppState): OfferPreview[] => state.favorites.offers;

export const getFavoritesStatus = (state: AppState): RequestStatus => state.favorites.status;
export const getFavoritesCount = (state: AppState): number => getFavoriteOffers(state).length;
export const getIsFavoritesEmpty = (state: AppState): boolean =>
  getFavoritesStatus(state) === RequestStatus.Succeeded && getFavoritesCount(state) === 0;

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
  },
);
