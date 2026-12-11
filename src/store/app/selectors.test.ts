import { describe, expect, it } from 'vitest';
import { CityName } from '@six-cities/enums/city-name';
import { makeAppState } from '@six-cities/testing/mocks/make-app-state';
import type { AppState } from '@six-cities/types/app-state';
import { getCurrentCity } from './selectors';

describe('App selectors', () => {
  describe('getCurrentCity', () => {
    it('should return the selected city', () => {
      const state: AppState = makeAppState({ app: { currentCity: CityName.Amsterdam } });

      expect(getCurrentCity(state)).toBe(CityName.Amsterdam);
    });
  });
});
