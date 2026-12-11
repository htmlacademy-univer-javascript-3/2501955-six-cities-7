import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RequestStatus } from '@six-cities/enums/request-status';
import { favorites } from '@six-cities/store/favorites/favorites';
import { renderWithProviders } from '@six-cities/testing/utils/render-with-providers';
import { AUTHORIZED_USER } from '@six-cities/testing/mocks/user-state';
import FavoritesPage from './favorites-page';

describe('FavoritesPage', () => {
  function renderFavorites(status: RequestStatus): void {
    renderWithProviders(<FavoritesPage />, {
      user: AUTHORIZED_USER,
      favorites: { ...favorites.getInitialState(), status },
    });
  }

  it.each([RequestStatus.Idle, RequestStatus.Pending])('should show a loader for the %s state', (status) => {
    renderFavorites(status);

    expect(screen.getByRole('status')).toHaveTextContent('Loading favorites...');
  });

  it('should show the empty state after loading an empty list', () => {
    renderFavorites(RequestStatus.Succeeded);

    expect(screen.getByText('Nothing yet saved.')).toBeVisible();
  });

  it('should show an error when the list cannot be loaded', () => {
    renderFavorites(RequestStatus.Failed);

    expect(screen.getByRole('alert')).toHaveTextContent('Could not load favorites.');
  });
});
