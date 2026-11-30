import { createReducer } from '@reduxjs/toolkit';
import { AuthorizationStatus } from '../enums/authorization-status';
import { CityName } from '../enums/city-name';
import { OFFERS } from '../mocks/offers';
import { OFFER_REVIEWS } from '../mocks/offer-reviews';
import type { AppState } from '../types/app-state';
import type { OfferPreview } from '../types/offer-preview';
import { mapOffersToPreviews } from '../utils/map-offers-to-previews';
import {
  dropCurrentOffer,
  fetchCurrentOffer,
  fetchFavorites,
  fetchNearOffers,
  fetchOffers,
  fetchReviews,
  setAuthorizationStatus,
  setCurrentCity,
} from './actions';

const OFFER_PREVIEWS: OfferPreview[] = mapOffersToPreviews(OFFERS);

const initialState: AppState = {
  authorizationStatus: AuthorizationStatus.NoAuth,
  currentCity: CityName.Paris,
  favorites: [],
  offers: [],
  currentOffer: null,
  nearOffers: [],
  reviews: [],
};

export const reducer = createReducer<AppState>(initialState, (builder) => {
  builder
    .addCase(setAuthorizationStatus, (state, action) => {
      state.authorizationStatus = action.payload;
    })
    .addCase(setCurrentCity, (state, action) => {
      state.currentCity = action.payload;
    })
    .addCase(fetchFavorites, (state) => {
      state.favorites = OFFER_PREVIEWS.filter((offer) => offer.isFavorite);
    })
    .addCase(fetchOffers, (state) => {
      state.offers = OFFER_PREVIEWS;
    })
    .addCase(fetchCurrentOffer, (state, action) => {
      state.currentOffer =
        OFFERS.find((offer) => offer.id === action.payload) ?? null;
    })
    .addCase(dropCurrentOffer, (state) => {
      state.currentOffer = null;
      state.nearOffers = [];
      state.reviews = [];
    })
    .addCase(fetchNearOffers, (state, action) => {
      state.nearOffers = OFFER_PREVIEWS.filter(
        (offer) => offer.id !== action.payload,
      ).slice(0, 3);
    })
    .addCase(fetchReviews, (state) => {
      state.reviews = OFFER_REVIEWS;
    });
});
