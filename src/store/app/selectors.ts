import type { CityName } from '@six-cities/enums/city-name';
import type { AppState } from '@six-cities/types/app-state';

export const getCurrentCity = (state: AppState): CityName => state.app.currentCity;
