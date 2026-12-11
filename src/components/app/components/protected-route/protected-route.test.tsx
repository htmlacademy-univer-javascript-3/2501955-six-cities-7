import { screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppRoute } from '@six-cities/enums/app-route';
import { AuthorizationStatus } from '@six-cities/enums/authorization-status';
import { AUTHORIZED_USER, GUEST_USER } from '@six-cities/testing/mocks/user-state';
import { renderWithProviders } from '@six-cities/testing/utils/render-with-providers';
import type { UserState } from '@six-cities/types/user-state';
import ProtectedRoute from './protected-route';

describe('ProtectedRoute', () => {
  const protectedContent: string = 'Protected content';
  const redirectedContent: string = 'Redirect destination';

  function renderRoute(restrictedFor: AuthorizationStatus, user?: UserState): void {
    renderWithProviders(
      <Routes>
        <Route path={AppRoute.Root} element={(
          <ProtectedRoute restrictedFor={restrictedFor} redirectTo={AppRoute.Login}>
            <p>{protectedContent}</p>
          </ProtectedRoute>
        )}
        />
        <Route path={AppRoute.Login} element={<p>{redirectedContent}</p>} />
      </Routes>,
      user ? { user } : undefined,
    );
  }

  it('should show a loader for an unknown session', () => {
    renderRoute(AuthorizationStatus.NoAuth);

    expect(screen.getByRole('status')).toHaveTextContent('Checking your session...');
  });

  it.each([
    ['an authorized user', AuthorizationStatus.NoAuth, AUTHORIZED_USER],
    ['a guest', AuthorizationStatus.Auth, GUEST_USER],
  ])('should render the children when access is allowed for %s', (_scenario, restrictedFor, user) => {
    renderRoute(restrictedFor, user);

    expect(screen.getByText(protectedContent)).toBeVisible();
  });

  it.each([
    ['a guest', AuthorizationStatus.NoAuth, GUEST_USER],
    ['an authorized user', AuthorizationStatus.Auth, AUTHORIZED_USER],
  ])('should redirect when access is restricted for %s', (_scenario, restrictedFor, user) => {
    renderRoute(restrictedFor, user);

    expect(screen.getByText(redirectedContent)).toBeVisible();
  });
});
