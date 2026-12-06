import { createSelector } from '@reduxjs/toolkit';
import type { RequestStatus } from '@six-cities/enums/request-status';
import type { AppState } from '@six-cities/types/app-state';
import type { OfferPreview } from '@six-cities/types/offer-preview';
import { getCurrentCity } from '../app/selectors';

const getOffers = (state: AppState): OfferPreview[] => state.offers.offers;

export const getOffersStatus = (state: AppState): RequestStatus => state.offers.status;

export const getCurrentCityOfferPreviews: (state: AppState) => OfferPreview[] = createSelector(
  [getOffers, getCurrentCity],
  (offers, currentCity) => offers.filter((offer) => offer.city.name === currentCity),
);
