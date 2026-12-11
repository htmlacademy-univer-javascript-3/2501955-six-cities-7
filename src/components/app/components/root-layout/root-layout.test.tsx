import { screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppRoute } from '@six-cities/enums/app-route';
import { RequestStatus } from '@six-cities/enums/request-status';
import { favorites } from '@six-cities/store/favorites/favorites';
import { renderWithProviders } from '@six-cities/testing/utils/render-with-providers';
import RootLayout from './root-layout';

describe('RootLayout', () => {
  function renderLayout(path: AppRoute, status: RequestStatus = RequestStatus.Idle): void {
    renderWithProviders(
      <Routes>
        <Route element={<RootLayout />}>
          <Route path={path} element={<main>Page content</main>} />
        </Route>
      </Routes>,
      { favorites: { ...favorites.getInitialState(), status } },
      [path],
    );
  }

  it('should render the content of the nested route', () => {
    renderLayout(AppRoute.Root);

    expect(screen.getByRole('main')).toHaveTextContent('Page content');
  });

  it.each([
    [AppRoute.Root, 'page--main'],
    [AppRoute.Login, 'page--login'],
  ])('should apply the layout class for %s', (path, className) => {
    renderLayout(path);

    expect(screen.getByTestId('root-layout')).toHaveClass(className);
  });

  it('should apply the empty favorites layout after loading an empty list', () => {
    renderLayout(AppRoute.Favorites, RequestStatus.Succeeded);

    expect(screen.getByTestId('root-layout')).toHaveClass('page--favorites-empty');
  });

  it('should not apply the empty favorites layout while the list is loading', () => {
    renderLayout(AppRoute.Favorites, RequestStatus.Pending);

    expect(screen.getByTestId('root-layout')).not.toHaveClass('page--favorites-empty');
  });
});
