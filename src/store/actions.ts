import {
  createAction,
  type ActionCreatorWithPayload,
} from '@reduxjs/toolkit';
import { ActionNamespace } from '../enums/action-namespace';
import type { AppRoute } from '../enums/app-route';
import type { AuthorizationStatus } from '../enums/authorization-status';
import type { CityName } from '../enums/city-name';
import type { Offer } from '../types/offer';
import type { OfferPreview } from '../types/offer-preview';
import type { OfferReview } from '../types/offer-review';

type OfferRequestPayload = {
  offerRequestId: string;
};

type LoadCurrentOfferPayload = OfferRequestPayload & {
  offer: Offer;
};

type LoadNearOffersPayload = OfferRequestPayload & {
  nearOffers: OfferPreview[];
};

type LoadReviewsPayload = OfferRequestPayload & {
  reviews: OfferReview[];
};

export const setCurrentCity: ActionCreatorWithPayload<CityName> = createAction<CityName>(
  `${ActionNamespace.App}/setCurrentCity`
);
export const redirectToRoute: ActionCreatorWithPayload<AppRoute> = createAction<AppRoute>(
  `${ActionNamespace.App}/redirectToRoute`
);

export const loadOffers: ActionCreatorWithPayload<OfferPreview[]> = createAction<OfferPreview[]>(
  `${ActionNamespace.Offers}/load`
);

export const loadCurrentOffer: ActionCreatorWithPayload<LoadCurrentOfferPayload> = createAction<LoadCurrentOfferPayload>(
  `${ActionNamespace.CurrentOffer}/loadOffer`,
);
export const loadNearOffers: ActionCreatorWithPayload<LoadNearOffersPayload> = createAction<LoadNearOffersPayload>(
  `${ActionNamespace.CurrentOffer}/loadNearOffers`,
);
export const loadReviews: ActionCreatorWithPayload<LoadReviewsPayload> = createAction<LoadReviewsPayload>(
  `${ActionNamespace.CurrentOffer}/loadReviews`,
);
export const dropCurrentOffer: ActionCreatorWithPayload<string> = createAction<string>(
  `${ActionNamespace.CurrentOffer}/drop`,
);

export const setAuthorizationStatus: ActionCreatorWithPayload<AuthorizationStatus> = createAction<AuthorizationStatus>(
  `${ActionNamespace.User}/setAuthorizationStatus`,
);
