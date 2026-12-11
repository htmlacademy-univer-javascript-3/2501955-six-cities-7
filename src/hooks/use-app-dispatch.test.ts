import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CityName } from '@six-cities/enums/city-name';
import { setCurrentCity } from '@six-cities/store/app/app';
import { createTestProviders } from '@six-cities/testing/utils/create-test-providers';
import { useAppDispatch } from './use-app-dispatch';

describe('useAppDispatch', () => {
  it('should dispatch an action to the store from the provider', () => {
    const { store, wrapper } = createTestProviders();
    const { result } = renderHook(useAppDispatch, { wrapper });

    act(() => {
      result.current(setCurrentCity(CityName.Cologne));
    });

    expect(store.getState().app.currentCity).toBe(CityName.Cologne);
  });
});
