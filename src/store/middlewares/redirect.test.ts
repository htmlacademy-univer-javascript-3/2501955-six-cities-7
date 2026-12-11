import { beforeEach, describe, expect, it, vi } from 'vitest';
import browserHistory from '@six-cities/constants/browser-history';
import { AppRoute } from '@six-cities/enums/app-route';
import { CityName } from '@six-cities/enums/city-name';
import { createTestStore, type TestStoreContext } from '@six-cities/testing/utils/create-test-store';
import { setCurrentCity } from '../app/app';
import { redirectToRoute } from '../app/actions';
import { redirect } from './redirect';

vi.mock('@six-cities/constants/browser-history', () => ({ default: { replace: vi.fn() } }));

describe('Redirect middleware', () => {
  let context: TestStoreContext;

  beforeEach(() => {
    vi.mocked(browserHistory.replace).mockClear();
    context = createTestStore({}, [redirect]);
  });

  it('should replace the current location on redirectToRoute', () => {
    context.store.dispatch(redirectToRoute(AppRoute.NotFound));

    expect(browserHistory.replace).toHaveBeenCalledWith(AppRoute.NotFound);
  });

  it('should return the redirect action from the next middleware', () => {
    const action: ReturnType<typeof redirectToRoute> = redirectToRoute(AppRoute.NotFound);

    expect(context.store.dispatch(action)).toBe(action);
  });

  it('should not change the location for an unrelated action', () => {
    context.store.dispatch(setCurrentCity(CityName.Cologne));

    expect(browserHistory.replace).not.toHaveBeenCalled();
  });

  it('should forward an unrelated action to the reducer', () => {
    context.store.dispatch(setCurrentCity(CityName.Cologne));

    expect(context.store.getState().app.currentCity).toBe(CityName.Cologne);
  });
});
