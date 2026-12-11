import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RequestStatus } from '@six-cities/enums/request-status';
import { favorites } from '@six-cities/store/favorites/favorites';
import { makeOfferPreview } from '@six-cities/testing/mocks/offer-preview';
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
});
