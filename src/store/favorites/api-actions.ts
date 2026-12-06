import { createAsyncThunk } from '@reduxjs/toolkit';
import { ActionNamespace } from '../../enums/action-namespace';
import { APIRoute } from '../../enums/api-route';
import { RequestStatus } from '../../enums/request-status';
import type { APIThunkConfig } from '../../types/api-thunk-config';
import type { AppState } from '../../types/app-state';
import type { OfferPreview } from '../../types/offer-preview';
import { getIsAuthorized } from '../user/selectors';
import { getFavoritesStatus } from './selectors';

export const fetchFavorites = createAsyncThunk<OfferPreview[], undefined, APIThunkConfig>(
  `${ActionNamespace.Favorites}/fetch`,
  async (_arg, { extra: api, signal }) => {
    const { data } = await api.get<OfferPreview[]>(APIRoute.Favorite, { signal });
    return data;
  },
  {
    condition: (_arg, { getState }): boolean => {
      const state: AppState = getState();
      return getIsAuthorized(state) && getFavoritesStatus(state) !== RequestStatus.Pending;
    },
  },
);
