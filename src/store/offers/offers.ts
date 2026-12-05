import { createSlice } from '@reduxjs/toolkit';
import { ActionNamespace } from '../../enums/action-namespace';
import { RequestStatus } from '../../enums/request-status';
import type { OffersRequest } from '../../types/offers-request';
import { fetchOffers } from './api-actions';

const initialState: OffersRequest = {
  offers: [],
  status: RequestStatus.Idle,
};

export const offers = createSlice({
  name: ActionNamespace.Offers,
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchOffers.pending, (state) => {
        state.status = RequestStatus.Pending;
      })
      .addCase(fetchOffers.fulfilled, (state, action) => {
        state.offers = action.payload;
        state.status = RequestStatus.Succeeded;
      })
      .addCase(fetchOffers.rejected, (state) => {
        state.status = RequestStatus.Failed;
      });
  },
});
