import { createAsyncThunk } from '@reduxjs/toolkit';
import { ActionNamespace } from '@six-cities/enums/action-namespace';
import { APIRoute } from '@six-cities/enums/api-route';
import { RequestStatus } from '@six-cities/enums/request-status';
import type { APIThunkConfig } from '@six-cities/types/api-thunk-config';
import type { AppState } from '@six-cities/types/app-state';
import type { OfferPreview } from '@six-cities/types/offer-preview';
import { getIsAuthorized } from '../user/selectors';
import {
  getCanChangeFavoriteStatus,
  getFavoriteChangeRequestId,
  getFavoritesStatus,
  getHasPendingFavoriteChanges,
  getIsFavorite,
} from './selectors';

enum FavoriteStatus {
  Removed = 0,
  Added = 1,
}

type FavoriteOffer = OfferPreview & {
  isFavorite: boolean;
};

export const fetchFavorites = createAsyncThunk<OfferPreview[], undefined, APIThunkConfig>(
  `${ActionNamespace.Favorites}/fetch`,
  async (_arg, { extra: api, signal }) => {
    const { data } = await api.get<OfferPreview[]>(APIRoute.Favorite, { signal });
    return data;
  },
  {
    condition: (_arg, { getState }): boolean => {
      const state: AppState = getState();
      const status: RequestStatus = getFavoritesStatus(state);
      return getIsAuthorized(state) &&
        status !== RequestStatus.Pending &&
        (status === RequestStatus.Failed || !getHasPendingFavoriteChanges(state));
    },
  },
);

export const changeFavoriteStatus = createAsyncThunk<FavoriteOffer, string, APIThunkConfig>(
  `${ActionNamespace.Favorites}/changeStatus`,
  async (offerId, { dispatch, extra: api, getState, requestId, signal }) => {
    if (getFavoritesStatus(getState()) === RequestStatus.Failed) {
      await dispatch(fetchFavorites()).unwrap();
    }

    const state: AppState = getState();
    if (signal.aborted || getFavoriteChangeRequestId(state, offerId) !== requestId) {
      throw new Error('The favorite request is no longer active');
    }

    const status: FavoriteStatus = getIsFavorite(state, offerId) ? FavoriteStatus.Removed : FavoriteStatus.Added;
    const { data } = await api.post<FavoriteOffer>(
      `${APIRoute.Favorite}/${encodeURIComponent(offerId)}/${status}`,
      undefined,
      { signal },
    );
    return data;
  },
  {
    condition: (offerId, { getState }): boolean => getCanChangeFavoriteStatus(getState(), offerId),
  },
);
