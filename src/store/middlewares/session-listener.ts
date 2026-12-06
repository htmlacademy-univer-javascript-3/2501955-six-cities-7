import { createListenerMiddleware, isAnyOf, type AnyAction, type ThunkDispatch } from '@reduxjs/toolkit';
import type { AxiosInstance } from 'axios';
import type { AppState } from '@six-cities/types/app-state';
import { fetchFavorites } from '../favorites/api-actions';
import { checkAuthorizationStatus, login } from '../user/api-actions';

type SessionDispatch = ThunkDispatch<AppState, AxiosInstance, AnyAction>;

export const sessionListener = createListenerMiddleware<AppState, SessionDispatch>();

sessionListener.startListening({
  matcher: isAnyOf(checkAuthorizationStatus.fulfilled, login.fulfilled),
  effect: (_action, { dispatch }) => {
    void dispatch(fetchFavorites());
  },
});
