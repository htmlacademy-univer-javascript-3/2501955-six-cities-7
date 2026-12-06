import { createAsyncThunk } from '@reduxjs/toolkit';
import { isAxiosError } from 'axios';
import { StatusCodes } from 'http-status-codes';
import browserHistory from '@six-cities/constants/browser-history';
import { ActionNamespace } from '@six-cities/enums/action-namespace';
import { APIRoute } from '@six-cities/enums/api-route';
import { AppRoute } from '@six-cities/enums/app-route';
import type { APIThunkConfig } from '@six-cities/types/api-thunk-config';
import type { Offer } from '@six-cities/types/offer';
import type { OfferPreview } from '@six-cities/types/offer-preview';
import type { OfferQuery } from '@six-cities/types/offer-query';
import type { OfferReview } from '@six-cities/types/offer-review';
import type { PostReviewQuery } from '@six-cities/types/post-review-query';
import { redirectToRoute } from '../app/actions';
import { getCurrentOfferRequestId } from './selectors';

export const fetchCurrentOffer = createAsyncThunk<Offer, string, APIThunkConfig>(
  `${ActionNamespace.CurrentOffer}/fetchOffer`,
  async (offerId, { dispatch, extra: api, getState, requestId, signal }) => {
    const locationKey: string = browserHistory.location.key;

    try {
      const { data } = await api.get<Offer>(`${APIRoute.Offers}/${encodeURIComponent(offerId)}`, { signal });
      return data;
    } catch (error) {
      const isNotFound: boolean = isAxiosError(error) && error.response?.status === Number(StatusCodes.NOT_FOUND);
      const isCurrentRequest: boolean = !signal.aborted
        && getCurrentOfferRequestId(getState()) === requestId
        && browserHistory.location.key === locationKey;

      if (isNotFound && isCurrentRequest) {
        dispatch(redirectToRoute(AppRoute.NotFound));
      }

      throw error;
    }
  },
);

export const fetchNearOffers = createAsyncThunk<OfferPreview[], OfferQuery, APIThunkConfig>(
  `${ActionNamespace.CurrentOffer}/fetchNearOffers`,
  async ({ offerId }, { extra: api, signal }) => {
    const { data } = await api.get<OfferPreview[]>(`${APIRoute.Offers}/${encodeURIComponent(offerId)}/nearby`, { signal });
    return data;
  },
);

export const fetchReviews = createAsyncThunk<OfferReview[], OfferQuery, APIThunkConfig>(
  `${ActionNamespace.CurrentOffer}/fetchReviews`,
  async ({ offerId }, { extra: api, signal }) => {
    const { data } = await api.get<OfferReview[]>(`${APIRoute.Comments}/${encodeURIComponent(offerId)}`, { signal });
    return data;
  },
);

export const postReview = createAsyncThunk<OfferReview, PostReviewQuery, APIThunkConfig>(
  `${ActionNamespace.CurrentOffer}/postReview`,
  async ({ offerId, comment, rating }, { extra: api, signal }) => {
    const { data } = await api.post<OfferReview>(
      `${APIRoute.Comments}/${encodeURIComponent(offerId)}`,
      { comment, rating },
      { signal },
    );
    return data;
  },
);
