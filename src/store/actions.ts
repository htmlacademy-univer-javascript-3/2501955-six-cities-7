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

type RequestPayload = {
  requestId: string;
};
type LoadCurrentOfferPayload = RequestPayload & {
  offer: Offer;
};
type LoadNearOffersPayload = RequestPayload & {
  nearOffers: OfferPreview[];
};
type LoadReviewsPayload = RequestPayload & {
  reviews: OfferReview[];
};
type AddReviewPayload = RequestPayload & {
  review: OfferReview;
};
type LoadFavoritesPayload = RequestPayload & {
  offers: OfferPreview[];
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

export const loadFavorites: ActionCreatorWithPayload<LoadFavoritesPayload> = createAction<LoadFavoritesPayload>(
  `${ActionNamespace.Favorites}/load`,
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
export const addReview: ActionCreatorWithPayload<AddReviewPayload> = createAction<AddReviewPayload>(
  `${ActionNamespace.CurrentOffer}/addReview`,
);
export const dropCurrentOffer: ActionCreatorWithPayload<string> = createAction<string>(
  `${ActionNamespace.CurrentOffer}/drop`,
);

export const setAuthorizationStatus: ActionCreatorWithPayload<AuthorizationStatus> = createAction<AuthorizationStatus>(
  `${ActionNamespace.User}/setAuthorizationStatus`,
);
