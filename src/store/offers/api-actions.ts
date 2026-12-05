import { createAsyncThunk } from '@reduxjs/toolkit';
import { ActionNamespace } from '../../enums/action-namespace';
import { APIRoute } from '../../enums/api-route';
import type { APIThunkConfig } from '../../types/api-thunk-config';
import type { OfferPreview } from '../../types/offer-preview';

export const fetchOffers = createAsyncThunk<OfferPreview[], undefined, APIThunkConfig>(
  `${ActionNamespace.Offers}/fetch`,
  async (_arg, { extra: api, signal }) => {
    const { data } = await api.get<OfferPreview[]>(APIRoute.Offers, { signal });
    return data;
  },
);
