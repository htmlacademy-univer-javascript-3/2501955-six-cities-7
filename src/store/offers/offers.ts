import { createSlice } from '@reduxjs/toolkit';
import { ActionNamespace } from '@six-cities/enums/action-namespace';
import { RequestStatus } from '@six-cities/enums/request-status';
import type { OffersRequest } from '@six-cities/types/offers-request';
import { fetchOffers } from './api-actions';

const INITIAL_STATE: OffersRequest = {
  offers: [],
  status: RequestStatus.Idle,
};

export const offers = createSlice({
  name: ActionNamespace.Offers,
  initialState: INITIAL_STATE,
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
