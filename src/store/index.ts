import type { AxiosInstance } from 'axios';
import { configureStore } from '@reduxjs/toolkit';
import { createAPI } from '@six-cities/services/api';
import { redirect } from './middlewares/redirect';
import { sessionListener } from './middlewares/session-listener';
import { rootReducer } from './root-reducer';

const api: AxiosInstance = createAPI();

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) => getDefaultMiddleware({
    thunk: {
      extraArgument: api
    }
  }).prepend(sessionListener.middleware).concat(redirect)
});
