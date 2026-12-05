import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { ActionNamespace } from '../../enums/action-namespace';
import { CityName } from '../../enums/city-name';

type AppSliceState = {
  currentCity: CityName;
};

const initialState: AppSliceState = { currentCity: CityName.Paris };

export const app = createSlice({
  name: ActionNamespace.App,
  initialState,
  reducers: {
    setCurrentCity: (state, action: PayloadAction<CityName>) => {
      state.currentCity = action.payload;
    },
  },
});

export const { setCurrentCity } = app.actions;
