import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { ActionNamespace } from '@six-cities/enums/action-namespace';
import { RequestStatus } from '@six-cities/enums/request-status';
import type { CurrentOfferProcess } from '@six-cities/types/current-offer-process';
import type { OfferReview } from '@six-cities/types/offer-review';
import { fetchCurrentOffer, fetchNearOffers, fetchReviews, postReview } from './api-actions';

export const currentOffer = createSlice({
  name: ActionNamespace.CurrentOffer,
  initialState: (): CurrentOfferProcess | null => null,
  reducers: {
    dropCurrentOffer: (state, action: PayloadAction<string>) => state?.requestId === action.payload ? null : state,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCurrentOffer.pending, (_state, action) => ({
        offerId: action.meta.arg,
        requestId: action.meta.requestId,
        status: RequestStatus.Pending,
        offer: null,
        nearOffers: [],
        nearOffersStatus: RequestStatus.Pending,
        reviews: [],
        reviewsStatus: RequestStatus.Pending,
      }))
      .addCase(fetchCurrentOffer.fulfilled, (state, action) => {
        if (state?.requestId === action.meta.requestId) {
          state.offer = action.payload;
          state.status = RequestStatus.Succeeded;
        }
      })
      .addCase(fetchCurrentOffer.rejected, (state, action) => {
        if (state?.requestId === action.meta.requestId) {
          state.status = RequestStatus.Failed;
        }
      })
      .addCase(fetchNearOffers.fulfilled, (state, action) => {
        if (state?.requestId === action.meta.arg.requestId) {
          state.nearOffers = action.payload;
          state.nearOffersStatus = RequestStatus.Succeeded;
        }
      })
      .addCase(fetchNearOffers.rejected, (state, action) => {
        if (state?.requestId === action.meta.arg.requestId) {
          state.nearOffersStatus = RequestStatus.Failed;
        }
      })
      .addCase(fetchReviews.fulfilled, (state, action) => {
        if (state?.requestId === action.meta.arg.requestId) {
          const loadedReviews: OfferReview[] = action.payload;
          const loadedReviewIds: Set<string> = new Set(loadedReviews.map((review) => review.id));
          state.reviews = [
            ...loadedReviews,
            ...state.reviews.filter((review) => !loadedReviewIds.has(review.id)),
          ];
          state.reviewsStatus = RequestStatus.Succeeded;
        }
      })
      .addCase(fetchReviews.rejected, (state, action) => {
        if (state?.requestId === action.meta.arg.requestId) {
          state.reviewsStatus = RequestStatus.Failed;
        }
      })
      .addCase(postReview.fulfilled, (state, action) => {
        const review: OfferReview = action.payload;
        if (state?.requestId === action.meta.arg.requestId && !state.reviews.some(({ id }) => id === review.id)) {
          state.reviews.push(review);
        }
      });
  },
});

export const { dropCurrentOffer } = currentOffer.actions;
