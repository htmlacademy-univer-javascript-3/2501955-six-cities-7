import { createSlice } from '@reduxjs/toolkit';
import { ActionNamespace } from '@six-cities/enums/action-namespace';
import { RequestStatus } from '@six-cities/enums/request-status';
import type { FavoritesRequest } from '@six-cities/types/favorites-request';
import { checkAuthorizationStatus, logout } from '../user/api-actions';
import { changeFavoriteStatus, fetchFavorites } from './api-actions';

const INITIAL_STATE: FavoritesRequest = {
  offers: [],
  status: RequestStatus.Idle,
  requestId: null,
  changeRequestIds: {},
};

export const favorites = createSlice({
  name: ActionNamespace.Favorites,
  initialState: INITIAL_STATE,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchFavorites.pending, (state, action) => {
        state.status = RequestStatus.Pending;
        state.requestId = action.meta.requestId;
      })
      .addCase(fetchFavorites.fulfilled, (state, action) => {
        if (state.requestId === action.meta.requestId) {
          state.offers = action.payload;
          state.status = RequestStatus.Succeeded;
          state.requestId = null;
        }
      })
      .addCase(fetchFavorites.rejected, (state, action) => {
        if (state.requestId === action.meta.requestId) {
          state.status = RequestStatus.Failed;
          state.requestId = null;
        }
      })
      .addCase(changeFavoriteStatus.pending, (state, action) => {
        state.changeRequestIds[action.meta.arg] = action.meta.requestId;
      })
      .addCase(changeFavoriteStatus.fulfilled, (state, action) => {
        const { arg: offerId, requestId }: typeof action.meta = action.meta;
        if (state.changeRequestIds[offerId] !== requestId) {
          return;
        }

        delete state.changeRequestIds[offerId];
        const favoriteIndex: number = state.offers.findIndex(({ id }) => id === offerId);
        if (action.payload.isFavorite) {
          if (favoriteIndex === -1) {
            state.offers.push(action.payload);
          } else {
            state.offers[favoriteIndex] = action.payload;
          }
        } else if (favoriteIndex !== -1) {
          state.offers.splice(favoriteIndex, 1);
        }
      })
      .addCase(changeFavoriteStatus.rejected, (state, action) => {
        const { arg: offerId, requestId }: typeof action.meta = action.meta;
        if (state.changeRequestIds[offerId] === requestId) {
          delete state.changeRequestIds[offerId];
        }
      })
      .addCase(checkAuthorizationStatus.rejected, (state, action) => action.meta.aborted ? state : INITIAL_STATE)
      .addCase(logout.fulfilled, () => INITIAL_STATE);
  },
});
