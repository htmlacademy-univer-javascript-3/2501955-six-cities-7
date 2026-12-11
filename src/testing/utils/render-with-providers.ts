import { render, type queries, type RenderResult } from '@testing-library/react';
import type { ReactElement } from 'react';
import type { MemoryRouterProps } from 'react-router-dom';
import type { AppState } from '@six-cities/types/app-state';
import { createTestProviders } from './create-test-providers';
import type { TestStoreContext } from './create-test-store';

type RenderWithProvidersResult = RenderResult & TestStoreContext;

export function renderWithProviders(
  component: ReactElement,
  preloadedState?: Partial<AppState>,
  initialEntries?: MemoryRouterProps['initialEntries'],
): RenderWithProvidersResult {
  const { store, mockApi, wrapper }: ReturnType<typeof createTestProviders> = createTestProviders(preloadedState, initialEntries);

  return {
    ...render<typeof queries>(component, { wrapper }),
    store,
    mockApi,
  };
}
