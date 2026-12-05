import type { CityName } from '../../enums/city-name';
import type { AppState } from '../../types/app-state';

export const getCurrentCity = (state: AppState): CityName => state.app.currentCity;
