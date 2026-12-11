import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StatusCodes } from 'http-status-codes';
import { Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { APIRoute } from '@six-cities/enums/api-route';
import { AppRoute } from '@six-cities/enums/app-route';
import { RequestStatus } from '@six-cities/enums/request-status';
import { favorites } from '@six-cities/store/favorites/favorites';
import { makeOfferPreview } from '@six-cities/testing/mocks/make-offer-preview';
import { renderWithProviders } from '@six-cities/testing/utils/render-with-providers';
import { AUTHORIZED_USER, GUEST_USER } from '@six-cities/testing/mocks/user-state';
import type { FavoritesRequest } from '@six-cities/types/favorites-request';
import type { OfferPreview } from '@six-cities/types/offer-preview';
import OfferBookmarksButton from './offer-bookmarks-button';

describe('OfferBookmarksButton', () => {
  const offer: OfferPreview = makeOfferPreview();
  const loadedFavorites: FavoritesRequest = { ...favorites.getInitialState(), status: RequestStatus.Succeeded, offers: [offer] };

  it('should show an enabled bookmark button to a guest', () => {
    renderWithProviders(<OfferBookmarksButton offerId={offer.id} />, { user: GUEST_USER });

    expect(screen.getByRole('button')).toBeEnabled();
  });

  it('should apply the active style when the offer is already in favorites', () => {
    renderWithProviders(<OfferBookmarksButton offerId={offer.id} isFullSize />, {
      user: AUTHORIZED_USER,
      favorites: loadedFavorites,
    });

    expect(screen.getByRole('button')).toHaveClass('offer__bookmark-button--active');
  });

  it('should disable the button during a pending update for this offer', () => {
    renderWithProviders(<OfferBookmarksButton offerId={offer.id} />, {
      user: AUTHORIZED_USER,
      favorites: { ...loadedFavorites, changeRequestIds: { [offer.id]: 'favorite-request' } },
    });

    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('should take a guest to sign in when clicking the button', async () => {
    renderWithProviders(
      <Routes>
        <Route path={AppRoute.Root} element={<OfferBookmarksButton offerId={offer.id} />} />
        <Route path={AppRoute.Login} element={<p>Sign-in page</p>} />
      </Routes>,
      { user: GUEST_USER },
    );

    await userEvent.setup().click(screen.getByRole('button'));

    expect(screen.getByText('Sign-in page')).toBeVisible();
  });

  it.each([
    ['add', [], 1, true],
    ['remove', [offer], 0, false],
  ])('should update the active style after a click to %s the offer', async (_operation, offers, status, isFavorite) => {
    const { mockApi } = renderWithProviders(
      <OfferBookmarksButton offerId={offer.id} isFullSize />,
      { user: AUTHORIZED_USER, favorites: { ...loadedFavorites, offers } },
    );
    mockApi.onPost(`${APIRoute.Favorite}/${offer.id}/${status}`).reply(StatusCodes.OK, { ...offer, isFavorite });

    await userEvent.setup().click(screen.getByRole('button'));

    expect(screen.getByRole('button').classList.contains('offer__bookmark-button--active')).toBe(isFavorite);
  });
});
