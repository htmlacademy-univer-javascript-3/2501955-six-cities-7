import { createSlice } from '@reduxjs/toolkit';
import { ActionNamespace } from '../../enums/action-namespace';
import { RequestStatus } from '../../enums/request-status';
import type { FavoritesRequest } from '../../types/favorites-request';
import { checkAuthorizationStatus, logout } from '../user/api-actions';
import { fetchFavorites } from './api-actions';

const initialState: FavoritesRequest = {
  offers: [],
  status: RequestStatus.Idle,
  requestId: null,
};

export const favorites = createSlice({
  name: ActionNamespace.Favorites,
  initialState,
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
      .addCase(checkAuthorizationStatus.rejected, (state, action) => action.meta.aborted ? state : initialState)
      .addCase(logout.fulfilled, () => initialState);
  },
});
