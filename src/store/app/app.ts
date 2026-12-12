import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { ActionNamespace } from '@six-cities/enums/action-namespace';
import { CityName } from '@six-cities/enums/city-name';

type AppSliceState = {
  currentCity: CityName;
};

const INITIAL_STATE: AppSliceState = { currentCity: CityName.Paris };

export const app = createSlice({
  name: ActionNamespace.App,
  initialState: INITIAL_STATE,
  reducers: {
    setCurrentCity: (state, action: PayloadAction<CityName>) => {
      state.currentCity = action.payload;
    },
  },
});

export const { setCurrentCity } = app.actions;
