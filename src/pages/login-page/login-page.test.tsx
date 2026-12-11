import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppRoute } from '@six-cities/enums/app-route';
import { CityName } from '@six-cities/enums/city-name';
import { renderWithProviders } from '@six-cities/testing/utils/render-with-providers';
import LoginPage from './login-page';
import * as randomCity from './utils/get-random-city';

describe('LoginPage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should select the suggested city and navigate to the main page on click', async () => {
    vi.spyOn(randomCity, 'getRandomCity').mockReturnValue(CityName.Cologne);
    const { store } = renderWithProviders(
      <Routes>
        <Route path={AppRoute.Root} element={<p>Offers page</p>} />
        <Route path={AppRoute.Login} element={<LoginPage />} />
      </Routes>,
      {},
      [AppRoute.Login],
    );

    await userEvent.setup().click(screen.getByRole('link', { name: CityName.Cologne }));

    expect(store.getState().app.currentCity).toBe(CityName.Cologne);
    expect(screen.getByText('Offers page')).toBeVisible();
  });
});
