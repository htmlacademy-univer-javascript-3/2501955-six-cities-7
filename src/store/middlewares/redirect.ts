import type { Action, Middleware } from '@reduxjs/toolkit';
import browserHistory from '@six-cities/constants/browser-history';
import { redirectToRoute } from '../app/actions';

export const redirect: Middleware = () => (next) => (action: Action<unknown>): unknown => {
  if (redirectToRoute.match(action)) {
    browserHistory.replace(action.payload);
  }

  return next(action);
};
