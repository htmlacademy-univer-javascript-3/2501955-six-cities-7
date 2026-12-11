import { describe, expect, it } from 'vitest';
import { CityName } from '@six-cities/enums/city-name';
import { app, setCurrentCity } from './app';

describe('App reducer', () => {
  it('should select Paris by default', () => {
    expect(app.reducer(undefined, { type: 'unknown' })).toEqual({ currentCity: CityName.Paris });
  });

  it('should change the selected city', () => {
    expect(app.reducer(undefined, setCurrentCity(CityName.Amsterdam))).toEqual({ currentCity: CityName.Amsterdam });
  });
});
