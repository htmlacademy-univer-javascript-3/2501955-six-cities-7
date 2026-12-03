import { createAsyncThunk } from '@reduxjs/toolkit';
import { isAxiosError, type AxiosInstance } from 'axios';
import { StatusCodes } from 'http-status-codes';
import { ActionNamespace } from '../enums/action-namespace';
import { APIRoute } from '../enums/api-route';
import { AppRoute } from '../enums/app-route';
import type { AppDispatch, AppState } from '../types/app-state';
import type { Offer } from '../types/offer';
import type { OfferPreview } from '../types/offer-preview';
import type { OfferQuery } from '../types/offer-query';
import type { OfferReview } from '../types/offer-review';
import { loadCurrentOffer, loadNearOffers, loadOffers, loadReviews, redirectToRoute } from './actions';
import browserHistory from '../constants/browser-history';

type APIThunkConfig = {
  dispatch: AppDispatch;
  state: AppState;
  extra: AxiosInstance;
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

export const fetchCurrentOffer = createAsyncThunk<void, string, APIThunkConfig>(
  `${ActionNamespace.CurrentOffer}/fetchOffer`,
  async (offerId, { dispatch, extra: api, getState, requestId, signal }) => {
    const locationKey: string = browserHistory.location.key;

    try {
      const { data } = await api.get<Offer>(`${APIRoute.Offers}/${encodeURIComponent(offerId)}`, { signal });
      if (!signal.aborted) {
        dispatch(loadCurrentOffer({ offer: data, offerRequestId: requestId }));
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
  async ({ offerId, offerRequestId }, { dispatch, extra: api, signal }) => {
    const { data } = await api.get<OfferPreview[]>(`${APIRoute.Offers}/${encodeURIComponent(offerId)}/nearby`, { signal });
    if (!signal.aborted) {
      dispatch(loadNearOffers({ nearOffers: data, offerRequestId }));
    }
  },
);
export const fetchReviews = createAsyncThunk<void, OfferQuery, APIThunkConfig>(
  `${ActionNamespace.CurrentOffer}/fetchReviews`,
  async ({ offerId, offerRequestId }, { dispatch, extra: api, signal }) => {
    const { data } = await api.get<OfferReview[]>(`${APIRoute.Comments}/${encodeURIComponent(offerId)}`, { signal });
    if (!signal.aborted) {
      dispatch(loadReviews({ reviews: data, offerRequestId }));
    }
  },
);
