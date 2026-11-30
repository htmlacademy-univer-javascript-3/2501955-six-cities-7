import { createAction, type ActionCreatorWithPayload, type ActionCreatorWithoutPayload } from '@reduxjs/toolkit';
import { ActionNamespace } from '../enums/action-namespace';
import type { AuthorizationStatus } from '../enums/authorization-status';
import type { CityName } from '../enums/city-name';

export const setAuthorizationStatus: ActionCreatorWithPayload<AuthorizationStatus> =
  createAction<AuthorizationStatus>(`${ActionNamespace.AuthorizationStatus}/set`);

export const setCurrentCity: ActionCreatorWithPayload<CityName> =
  createAction<CityName>(`${ActionNamespace.CurrentCity}/set`);

export const fetchFavorites: ActionCreatorWithoutPayload =
  createAction<void>(`${ActionNamespace.Favorites}/fetch`);

export const fetchOffers: ActionCreatorWithoutPayload =
  createAction<void>(`${ActionNamespace.Offers}/fetch`);

export const fetchCurrentOffer: ActionCreatorWithPayload<string> =
  createAction<string>(`${ActionNamespace.CurrentOffer}/fetch`);
export const dropCurrentOffer: ActionCreatorWithoutPayload =
  createAction<void>(`${ActionNamespace.CurrentOffer}/drop`);

export const fetchNearOffers: ActionCreatorWithPayload<string> =
  createAction<string>(`${ActionNamespace.NearOffers}/fetch`);

export const fetchReviews: ActionCreatorWithPayload<string> =
  createAction<string>(`${ActionNamespace.Reviews}/fetch`);

