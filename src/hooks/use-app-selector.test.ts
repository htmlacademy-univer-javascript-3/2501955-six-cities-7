import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CityName } from '@six-cities/enums/city-name';
import { setCurrentCity } from '@six-cities/store/app/app';
import { getCurrentCity } from '@six-cities/store/app/selectors';
import { createTestProviders } from '@six-cities/testing/utils/create-test-providers';
import { useAppSelector } from './use-app-selector';

describe('useAppSelector', () => {
  it('should update the selected value when the store changes', () => {
    const { store, wrapper } = createTestProviders();
    const { result } = renderHook(() => useAppSelector(getCurrentCity), { wrapper });

    expect(result.current).toBe(CityName.Paris);
    act(() => {
      store.dispatch(setCurrentCity(CityName.Cologne));
    });

    expect(result.current).toBe(CityName.Cologne);
  });
});
