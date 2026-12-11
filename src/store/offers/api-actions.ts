import { createAsyncThunk } from '@reduxjs/toolkit';
import { ActionNamespace } from '@six-cities/enums/action-namespace';
import { APIRoute } from '@six-cities/enums/api-route';
import type { APIThunkConfig } from '@six-cities/types/api-thunk-config';
import type { OfferPreview } from '@six-cities/types/offer-preview';

export const fetchOffers = createAsyncThunk<OfferPreview[], undefined, APIThunkConfig>(
  `${ActionNamespace.Offers}/fetch`,
  async (_arg, { extra: api, signal }) => {
    const { data } = await api.get<OfferPreview[]>(APIRoute.Offers, { signal });
    return data;
  },
);
