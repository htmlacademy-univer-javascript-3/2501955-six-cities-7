import type { AxiosInstance } from 'axios';
import type { AppState } from './app-state';

export type APIThunkConfig<TRejectedValue = unknown> = {
  state: AppState;
  extra: AxiosInstance;
  rejectValue: TRejectedValue;
};
