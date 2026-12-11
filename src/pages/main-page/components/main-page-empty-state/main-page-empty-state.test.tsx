import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { CityName } from '@six-cities/enums/city-name';
import MainPageEmptyState from './main-page-empty-state';

describe('MainPageEmptyState', () => {
  beforeEach(() => {
    render(<MainPageEmptyState currentCity={CityName.Hamburg} />);
  });

  it('should announce that there are no available offers', () => {
    expect(screen.getByText('No places to stay available')).toBeVisible();
  });

  it('should name the selected city in the explanation', () => {
    expect(screen.getByText('We could not find any property available at the moment in Hamburg')).toBeVisible();
  });
});
