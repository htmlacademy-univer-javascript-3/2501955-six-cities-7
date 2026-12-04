import { createReducer } from '@reduxjs/toolkit';
import { AuthorizationStatus } from '../enums/authorization-status';
import { CityName } from '../enums/city-name';
import { RequestStatus } from '../enums/request-status';
import type { CurrentOfferRequest } from '../types/current-offer-request';
import type { FavoritesRequest } from '../types/favorites-request';
import type { OfferReview } from '../types/offer-review';
import type { OffersRequest } from '../types/offers-request';
import type { UserState } from '../types/user-state';
import {
  addReview,
  dropCurrentOffer,
  loadCurrentOffer,
  loadFavorites,
  loadNearOffers,
  loadOffers,
  loadReviews,
  setCurrentCity,
  setUser,
} from './actions';
import { fetchCurrentOffer, fetchFavorites, fetchNearOffers, fetchOffers, fetchReviews } from './api-actions';

type InitialState = {
  currentCity: CityName;
  favoritesRequest: FavoritesRequest;
  offersRequest: OffersRequest;
  currentOfferRequest: CurrentOfferRequest | null;
  user: UserState;
};

const initialState: InitialState = {
  currentCity: CityName.Paris,
  favoritesRequest: {
    offers: [],
    status: RequestStatus.Idle,
    requestId: null,
  },
  offersRequest: {
    offers: [],
    status: RequestStatus.Idle,
  },
  currentOfferRequest: null,
  user: {
    authorizationStatus: AuthorizationStatus.Unknown,
    email: null,
  },
};

export const reducer = createReducer(initialState, (builder) => {
  builder
    .addCase(setCurrentCity, (state, action) => {
      state.currentCity = action.payload;
    })
    .addCase(fetchOffers.pending, (state) => {
      state.offersRequest.status = RequestStatus.Pending;
    })
    .addCase(loadOffers, (state, action) => {
      state.offersRequest.offers = action.payload;
      state.offersRequest.status = RequestStatus.Succeeded;
    })
    .addCase(fetchOffers.rejected, (state) => {
      state.offersRequest.status = RequestStatus.Failed;
    })
    .addCase(fetchFavorites.pending, (state, action) => {
      state.favoritesRequest.status = RequestStatus.Pending;
      state.favoritesRequest.requestId = action.meta.requestId;
    })
    .addCase(loadFavorites, (state, action) => {
      if (state.favoritesRequest.requestId === action.payload.requestId) {
        state.favoritesRequest.offers = action.payload.offers;
        state.favoritesRequest.status = RequestStatus.Succeeded;
        state.favoritesRequest.requestId = null;
      }
    })
    .addCase(fetchFavorites.rejected, (state, action) => {
      if (state.favoritesRequest.requestId === action.meta.requestId) {
        state.favoritesRequest.status = RequestStatus.Failed;
        state.favoritesRequest.requestId = null;
      }
    })
    .addCase(fetchCurrentOffer.pending, (state, action) => {
      state.currentOfferRequest = {
        offerId: action.meta.arg,
        requestId: action.meta.requestId,
        status: RequestStatus.Pending,
        offer: null,
        nearOffers: [],
        nearOffersStatus: RequestStatus.Pending,
        reviews: [],
        reviewsStatus: RequestStatus.Pending,
      };
    })
    .addCase(loadCurrentOffer, (state, action) => {
      const request = state.currentOfferRequest;
      if (request?.requestId === action.payload.requestId) {
        request.offer = action.payload.offer;
        request.status = RequestStatus.Succeeded;
      }
    })
    .addCase(fetchCurrentOffer.rejected, (state, action) => {
      const request = state.currentOfferRequest;
      if (request?.requestId === action.meta.requestId) {
        request.status = RequestStatus.Failed;
      }
    })
    .addCase(loadNearOffers, (state, action) => {
      const request = state.currentOfferRequest;
      if (request?.requestId === action.payload.requestId) {
        request.nearOffers = action.payload.nearOffers;
        request.nearOffersStatus = RequestStatus.Succeeded;
      }
    })
    .addCase(fetchNearOffers.rejected, (state, action) => {
      const request = state.currentOfferRequest;
      if (request?.requestId === action.meta.arg.requestId) {
        request.nearOffersStatus = RequestStatus.Failed;
      }
    })
    .addCase(loadReviews, (state, action) => {
      const request = state.currentOfferRequest;
      if (request?.requestId === action.payload.requestId) {
        const loadedReviews: OfferReview[] = action.payload.reviews;
        const loadedReviewIds: Set<string> = new Set(loadedReviews.map((review) => review.id));
        request.reviews = [
          ...loadedReviews,
          ...request.reviews.filter((review) => !loadedReviewIds.has(review.id)),
        ];
        request.reviewsStatus = RequestStatus.Succeeded;
      }
    })
    .addCase(addReview, (state, action) => {
      const request: CurrentOfferRequest | null = state.currentOfferRequest;
      const review: OfferReview = action.payload.review;
      if (request?.requestId === action.payload.requestId && !request.reviews.some(({ id }) => id === review.id)) {
        request.reviews.push(review);
      }
    })
    .addCase(fetchReviews.rejected, (state, action) => {
      const request = state.currentOfferRequest;
      if (request?.requestId === action.meta.arg.requestId) {
        request.reviewsStatus = RequestStatus.Failed;
      }
    })
    .addCase(dropCurrentOffer, (state, action) => {
      if (state.currentOfferRequest?.requestId === action.payload) {
        state.currentOfferRequest = null;
      }
    })
    .addCase(setUser, (state, action) => {
      state.user = action.payload;
      if (action.payload.authorizationStatus === AuthorizationStatus.NoAuth) {
        state.favoritesRequest.offers = [];
        state.favoritesRequest.status = RequestStatus.Idle;
        state.favoritesRequest.requestId = null;
      }
    });
});
