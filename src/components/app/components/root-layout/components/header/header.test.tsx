import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoute } from '@six-cities/enums/app-route';
import { RequestStatus } from '@six-cities/enums/request-status';
import { favorites } from '@six-cities/store/favorites/favorites';
import { makeOfferPreview } from '@six-cities/testing/mocks/make-offer-preview';
import { renderWithProviders } from '@six-cities/testing/utils/render-with-providers';
import { AUTHORIZED_USER, GUEST_USER } from '@six-cities/testing/mocks/user-state';
import type { AppState } from '@six-cities/types/app-state';
import { useSignOut } from './hooks/use-sign-out';
import Header from './header';

vi.mock('./hooks/use-sign-out', () => ({ useSignOut: vi.fn() }));

describe('Header', () => {
  function mockSignOut(overrides: Partial<ReturnType<typeof useSignOut>> = {}): void {
    vi.mocked(useSignOut).mockReset().mockReturnValue({
      isSigningOut: false,
      hasSignOutError: false,
      handleSignOut: vi.fn(),
      ...overrides,
    });
  }

  function renderMainHeader(state: Partial<AppState> = {}): void {
    renderWithProviders(<Header isMainPage isLoginPage={false} />, state);
  }

  beforeEach(() => mockSignOut());

  describe('Account navigation', () => {
    it('should show a sign-in link for a guest', () => {
      renderMainHeader({ user: GUEST_USER });

      expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', AppRoute.Login);
    });

    it('should link to favorites and show the authorized email as the profile label', () => {
      renderMainHeader({ user: AUTHORIZED_USER });

      const profileLink: HTMLElement = within(screen.getByRole('navigation')).getByRole('link');
      expect(profileLink).toHaveAttribute('href', AppRoute.Favorites);
      expect(within(profileLink).getByText(AUTHORIZED_USER.email)).toBeVisible();
    });

    it('should show the number of saved offers', () => {
      renderMainHeader({
        user: AUTHORIZED_USER,
        favorites: { ...favorites.getInitialState(), status: RequestStatus.Succeeded, offers: [makeOfferPreview()] },
      });

      const count: HTMLElement = screen.getByTestId('favorites-count');
      expect(count).toBeVisible();
      expect(count).toHaveTextContent(/^1$/);
    });

    it('should not show navigation while the session is being checked', () => {
      renderMainHeader();

      expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
    });

    it('should not show navigation on the login page', () => {
      renderWithProviders(<Header isMainPage={false} isLoginPage />, { user: GUEST_USER });

      expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
    });

    it('should label the profile link Favorites when the authorized user has no email', () => {
      renderMainHeader({ user: { ...AUTHORIZED_USER, email: null } });

      expect(screen.getByRole('link', { name: /Favorites/ })).toHaveAttribute('href', AppRoute.Favorites);
    });
  });

  describe('Logo', () => {
    it('should link back to the main page from the login page', () => {
      renderWithProviders(<Header isMainPage={false} isLoginPage />, { user: GUEST_USER });

      expect(screen.getByRole('link', { name: '6 cities logo' })).toHaveAttribute('href', AppRoute.Root);
    });
  });

  describe('Sign out', () => {
    it('should call the sign-out handler on click', async () => {
      const handleSignOut: ReturnType<typeof vi.fn<[], void>> = vi.fn();
      mockSignOut({ handleSignOut });
      renderMainHeader({ user: AUTHORIZED_USER });

      await userEvent.setup().click(screen.getByRole('button', { name: 'Sign out' }));

      expect(handleSignOut).toHaveBeenCalledTimes(1);
    });

    it('should show the sign-out button to an authorized user', () => {
      renderMainHeader({ user: AUTHORIZED_USER });

      expect(screen.getByRole('button', { name: 'Sign out' })).toBeVisible();
    });

    it('should not show a sign-out button to a guest', () => {
      renderMainHeader({ user: GUEST_USER });

      expect(screen.queryByRole('button', { name: 'Sign out' })).not.toBeInTheDocument();
    });

    it('should disable the sign-out button while the request is pending', () => {
      mockSignOut({ isSigningOut: true });
      renderMainHeader({ user: AUTHORIZED_USER });

      expect(screen.getByRole('button', { name: 'Sign out' })).toBeDisabled();
    });

    it('should announce a sign-out error', () => {
      mockSignOut({ hasSignOutError: true });
      renderMainHeader({ user: AUTHORIZED_USER });

      expect(screen.getByRole('alert')).toHaveTextContent('Could not sign out. Please try again');
    });

    it('should leave the sign-out button enabled after an error', () => {
      mockSignOut({ hasSignOutError: true });
      renderMainHeader({ user: AUTHORIZED_USER });

      expect(screen.getByRole('button', { name: 'Sign out' })).toBeEnabled();
    });
  });
});
