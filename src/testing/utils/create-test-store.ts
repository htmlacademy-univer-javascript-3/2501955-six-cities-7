import {
  configureStore,
  type AnyAction,
  type EnhancedStore,
  type Middleware,
  type MiddlewareArray,
  type ThunkMiddleware,
} from '@reduxjs/toolkit';
import axios, { type AxiosInstance } from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { rootReducer } from '@six-cities/store/root-reducer';
import type { AppState } from '@six-cities/types/app-state';

type TestMiddlewares = [ThunkMiddleware<AppState, AnyAction, AxiosInstance>, ...Middleware[]];

export type TestStoreContext = {
  store: EnhancedStore<AppState, AnyAction, MiddlewareArray<TestMiddlewares>>;
  mockApi: MockAdapter;
};

export function createTestStore(preloadedState: Partial<AppState> = {}, middlewares: Middleware[] = []): TestStoreContext {
  const api: AxiosInstance = axios.create();
  const mockApi: MockAdapter = new MockAdapter(api, { onNoMatch: 'throwException' });
  const store: TestStoreContext['store'] = configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) => getDefaultMiddleware({
      thunk: { extraArgument: api },
    }).concat(...middlewares),
  });

  return { store, mockApi };
}
