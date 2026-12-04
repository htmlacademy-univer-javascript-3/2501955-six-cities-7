import { createAsyncThunk } from '@reduxjs/toolkit';
import { isAxiosError, type AxiosInstance } from 'axios';
import { StatusCodes } from 'http-status-codes';
import { ActionNamespace } from '../enums/action-namespace';
import { APIRoute } from '../enums/api-route';
import { AppRoute } from '../enums/app-route';
import { AuthorizationStatus } from '../enums/authorization-status';
import { RequestStatus } from '../enums/request-status';
import { dropAuthToken, saveAuthToken } from '../services/auth-token';
import type { AppDispatch, AppState } from '../types/app-state';
import type { AuthorizationData } from '../types/authorization-data';
import type { Offer } from '../types/offer';
import type { OfferPreview } from '../types/offer-preview';
import type { OfferQuery } from '../types/offer-query';
import type { OfferReview } from '../types/offer-review';
import type { PostReviewQuery } from '../types/post-review-query';
import type { UserData } from '../types/user-data';
import {
  addReview,
  loadCurrentOffer,
  loadFavorites,
  loadNearOffers,
  loadOffers,
  loadReviews,
  redirectToRoute,
  setUser,
} from './actions';
import { getIsAuthorized } from './selectors';
import browserHistory from '../constants/browser-history';

type APIThunkConfig<TRejectedValue = unknown> = {
  dispatch: AppDispatch;
  state: AppState;
  extra: AxiosInstance;
  rejectValue: TRejectedValue;
};

export const fetchOffers = createAsyncThunk<void, undefined, APIThunkConfig>(
  `${ActionNamespace.Offers}/fetch`,
  async (_arg, { dispatch, extra: api, signal }) => {
    const { data } = await api.get<OfferPreview[]>(APIRoute.Offers, { signal });
    if (!signal.aborted) {
      dispatch(loadOffers(data));
    }
  },
);

export const fetchFavorites = createAsyncThunk<void, undefined, APIThunkConfig>(
  `${ActionNamespace.Favorites}/fetch`,
  async (_arg, { dispatch, extra: api, requestId, signal }) => {
    const { data } = await api.get<OfferPreview[]>(APIRoute.Favorite, { signal });
    if (!signal.aborted) {
      dispatch(loadFavorites({ offers: data, requestId }));
    }
  },
  {
    condition: (_arg, { getState }): boolean => {
      const state: AppState = getState();
      return getIsAuthorized(state) && state.favoritesRequest.status !== RequestStatus.Pending;
    },
  },
);

export const fetchCurrentOffer = createAsyncThunk<void, string, APIThunkConfig>(
  `${ActionNamespace.CurrentOffer}/fetchOffer`,
  async (offerId, { dispatch, extra: api, getState, requestId, signal }) => {
    const locationKey: string = browserHistory.location.key;

    try {
      const { data } = await api.get<Offer>(`${APIRoute.Offers}/${encodeURIComponent(offerId)}`, { signal });
      if (!signal.aborted) {
        dispatch(loadCurrentOffer({ offer: data, requestId }));
      }
    } catch (error) {
      const isNotFound: boolean = isAxiosError(error) && error.response?.status === Number(StatusCodes.NOT_FOUND);
      const isCurrentRequest: boolean = !signal.aborted
        && getState().currentOfferRequest?.requestId === requestId
        && browserHistory.location.key === locationKey;

      if (isNotFound && isCurrentRequest) {
        dispatch(redirectToRoute(AppRoute.NotFound));
      }

      throw error;
    }
  },
);
export const fetchNearOffers = createAsyncThunk<void, OfferQuery, APIThunkConfig>(
  `${ActionNamespace.CurrentOffer}/fetchNearOffers`,
  async ({ offerId, requestId }, { dispatch, extra: api, signal }) => {
    const { data } = await api.get<OfferPreview[]>(`${APIRoute.Offers}/${encodeURIComponent(offerId)}/nearby`, { signal });
    if (!signal.aborted) {
      dispatch(loadNearOffers({ nearOffers: data, requestId }));
    }
  },
);
export const fetchReviews = createAsyncThunk<void, OfferQuery, APIThunkConfig>(
  `${ActionNamespace.CurrentOffer}/fetchReviews`,
  async ({ offerId, requestId }, { dispatch, extra: api, signal }) => {
    const { data } = await api.get<OfferReview[]>(`${APIRoute.Comments}/${encodeURIComponent(offerId)}`, { signal });
    if (!signal.aborted) {
      dispatch(loadReviews({ reviews: data, requestId }));
    }
  },
);

export const postReview = createAsyncThunk<void, PostReviewQuery, APIThunkConfig>(
  `${ActionNamespace.CurrentOffer}/postReview`,
  async ({ offerId, requestId, comment, rating }, { dispatch, extra: api, signal }) => {
    const { data } = await api.post<OfferReview>(
      `${APIRoute.Comments}/${encodeURIComponent(offerId)}`,
      { comment, rating },
      { signal },
    );
    if (!signal.aborted) {
      dispatch(addReview({ review: data, requestId }));
    }
  },
);

export const checkAuthorizationStatus = createAsyncThunk<void, undefined, APIThunkConfig>(
  `${ActionNamespace.User}/checkAuthorizationStatus`,
  async (_arg, { dispatch, extra: api, signal }) => {
    try {
      const { data: { email } } = await api.get<UserData>(APIRoute.Login, { signal });
      if (!signal.aborted) {
        dispatch(setUser({ authorizationStatus: AuthorizationStatus.Auth, email }));
        void dispatch(fetchFavorites());
      }
    } catch {
      if (!signal.aborted) {
        dispatch(setUser({ authorizationStatus: AuthorizationStatus.NoAuth, email: null }));
        dropAuthToken();
      }
    }
  },
);
export const login = createAsyncThunk<void, AuthorizationData, APIThunkConfig<string>>(
  `${ActionNamespace.User}/login`,
  async (credentials, { dispatch, extra: api, rejectWithValue, signal }) => {
    try {
      const { data: { token, email } } = await api.post<UserData>(APIRoute.Login, credentials, { signal });
      if (!signal.aborted) {
        saveAuthToken(token);
        dispatch(setUser({ authorizationStatus: AuthorizationStatus.Auth, email }));
        void dispatch(fetchFavorites());
      }
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === Number(StatusCodes.BAD_REQUEST)) {
        return rejectWithValue('Invalid email or password');
      }

      throw error;
    }
  },
);
export const logout = createAsyncThunk<void, undefined, APIThunkConfig>(
  `${ActionNamespace.User}/logout`,
  async (_arg, { dispatch, extra: api, signal }) => {
    try {
      await api.delete(APIRoute.Logout, { signal });
    } catch (error) {
      if (!isAxiosError(error) || error.response?.status !== Number(StatusCodes.UNAUTHORIZED)) {
        throw error;
      }
    }

    if (!signal.aborted) {
      dropAuthToken();
      dispatch(setUser({ authorizationStatus: AuthorizationStatus.NoAuth, email: null }));
    }
  },
);
