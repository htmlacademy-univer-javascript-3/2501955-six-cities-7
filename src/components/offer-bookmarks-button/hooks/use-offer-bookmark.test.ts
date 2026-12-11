import { act, renderHook, waitFor, type RenderHookResult } from '@testing-library/react';
import { StatusCodes } from 'http-status-codes';
import { useLocation } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { APIRoute } from '@six-cities/enums/api-route';
import { AppRoute } from '@six-cities/enums/app-route';
import { RequestStatus } from '@six-cities/enums/request-status';
import { favorites } from '@six-cities/store/favorites/favorites';
import { makeOfferPreview } from '@six-cities/testing/mocks/make-offer-preview';
import { AUTHORIZED_USER, GUEST_USER } from '@six-cities/testing/mocks/user-state';
import { createTestProviders } from '@six-cities/testing/utils/create-test-providers';
import type { AppState } from '@six-cities/types/app-state';
import type { FavoritesRequest } from '@six-cities/types/favorites-request';
import type { OfferPreview } from '@six-cities/types/offer-preview';
import { useOfferBookmark } from './use-offer-bookmark';

type BookmarkRoute = { bookmark: ReturnType<typeof useOfferBookmark>; pathname: string };

describe('useOfferBookmark', () => {
  const offer: OfferPreview = makeOfferPreview();
  const loadedFavorites: FavoritesRequest = { ...favorites.getInitialState(), status: RequestStatus.Succeeded };

  function renderBookmark(state: Partial<AppState>): RenderHookResult<BookmarkRoute, unknown> & ReturnType<typeof createTestProviders> {
    const providers: ReturnType<typeof createTestProviders> = createTestProviders(state);
    return {
      ...providers,
      ...renderHook((): BookmarkRoute => ({ bookmark: useOfferBookmark(offer.id), pathname: useLocation().pathname }), providers),
    };
  }

  it('should show whether the offer is saved', () => {
    const { result } = renderBookmark({
      user: AUTHORIZED_USER,
      favorites: { ...loadedFavorites, offers: [offer] },
    });

    expect(result.current.bookmark.isInBookmarks).toBe(true);
  });

  it('should redirect a guest to sign in on bookmark click', () => {
    const { result } = renderBookmark({ user: GUEST_USER });

    act(() => result.current.bookmark.handleBookmarkClick());

    expect(result.current.pathname).toBe(AppRoute.Login);
  });

  it('should send a favorite update for an authorized user with a loaded list', async () => {
    const { result, mockApi } = renderBookmark({
      user: AUTHORIZED_USER,
      favorites: loadedFavorites,
    });
    mockApi.onPost(`${APIRoute.Favorite}/${offer.id}/1`).reply(StatusCodes.OK, { ...offer, isFavorite: true });

    act(() => result.current.bookmark.handleBookmarkClick());

    await waitFor(() => expect(result.current.bookmark.isInBookmarks).toBe(true));
  });

  it('should not send another update for a pending bookmark', () => {
    const { result, mockApi } = renderBookmark({
      user: AUTHORIZED_USER,
      favorites: { ...loadedFavorites, changeRequestIds: { [offer.id]: 'favorite-request' } },
    });

    act(() => result.current.bookmark.handleBookmarkClick());

    expect(mockApi.history.post).toHaveLength(0);
  });
});
