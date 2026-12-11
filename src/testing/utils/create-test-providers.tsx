import type { ComponentType, PropsWithChildren, ReactElement } from 'react';
import { HelmetProvider } from 'react-helmet-async';
import { Provider } from 'react-redux';
import { MemoryRouter, type MemoryRouterProps } from 'react-router-dom';
import type { AppState } from '@six-cities/types/app-state';
import { createTestStore, type TestStoreContext } from './create-test-store';

type TestProviders = TestStoreContext & { wrapper: ComponentType<PropsWithChildren> };

export function createTestProviders(
  preloadedState?: Partial<AppState>,
  initialEntries?: MemoryRouterProps['initialEntries'],
): TestProviders {
  const { store, mockApi }: TestStoreContext = createTestStore(preloadedState);

  function TestWrapper({ children }: PropsWithChildren): ReactElement {
    return (
      <Provider store={store}>
        <HelmetProvider>
          <MemoryRouter initialEntries={initialEntries}>{children}</MemoryRouter>
        </HelmetProvider>
      </Provider>
    );
  }

  return { store, mockApi, wrapper: TestWrapper };
}
