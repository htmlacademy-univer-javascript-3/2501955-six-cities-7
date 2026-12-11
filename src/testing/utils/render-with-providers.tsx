import { render, type RenderResult } from '@testing-library/react';
import type { ReactElement } from 'react';
import { HelmetProvider } from 'react-helmet-async';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import type { AppState } from '@six-cities/types/app-state';
import { createTestStore, type TestStoreContext } from './test-store';

type RenderWithProvidersResult = RenderResult & TestStoreContext;

export function renderWithProviders(
  component: ReactElement,
  preloadedState?: Partial<AppState>,
): RenderWithProvidersResult {
  const { store, mockApi }: TestStoreContext = createTestStore(preloadedState);

  return {
    ...render(
      <Provider store={store}>
        <HelmetProvider>
          <MemoryRouter>{component}</MemoryRouter>
        </HelmetProvider>
      </Provider>,
    ),
    store,
    mockApi,
  };
}
