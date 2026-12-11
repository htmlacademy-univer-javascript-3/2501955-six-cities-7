import { describe, expect, it } from 'vitest';
import { RequestStatus } from '@six-cities/enums/request-status';
import { makeOfferPreview } from '@six-cities/testing/mocks/make-offer-preview';
import type { FavoritesRequest } from '@six-cities/types/favorites-request';
import { checkAuthorizationStatus, logout } from '../user/api-actions';
import { changeFavoriteStatus, fetchFavorites } from './api-actions';
import { favorites } from './favorites';

describe('Favorites reducer', () => {
  const favorite: ReturnType<typeof changeFavoriteStatus.fulfilled>['payload'] = { ...makeOfferPreview(), isFavorite: true };
  const listRequestId: string = 'favorites-list';
  const changeRequestId: string = 'favorite-change';
  const staleRequestId: string = 'stale-request';
  const error: Error = new Error('Request failed');
  const initialState: FavoritesRequest = favorites.getInitialState();
  const pendingState: FavoritesRequest = favorites.reducer(initialState, fetchFavorites.pending(listRequestId, undefined));
  const loadedState: FavoritesRequest = favorites.reducer(pendingState, fetchFavorites.fulfilled([favorite], listRequestId, undefined));
  const changeAction: ReturnType<typeof changeFavoriteStatus.pending> = changeFavoriteStatus.pending(changeRequestId, favorite.id);

  describe('Loading the list', () => {
    it('should start with an empty idle list and no active requests', () => {
      expect(favorites.reducer(undefined, { type: 'unknown' })).toEqual({
        offers: [],
        status: RequestStatus.Idle,
        requestId: null,
        changeRequestIds: {},
      });
    });

    it('should track the active request while favorites are loading', () => {
      expect(pendingState).toMatchObject({ status: RequestStatus.Pending, requestId: listRequestId });
    });

    it('should store favorites and clear the active request on success', () => {
      expect(loadedState).toEqual({ ...initialState, offers: [favorite], status: RequestStatus.Succeeded });
    });

    it('should clear the active request and mark a failure', () => {
      const action: ReturnType<typeof fetchFavorites.rejected> = fetchFavorites.rejected(error, listRequestId, undefined);

      expect(favorites.reducer(pendingState, action)).toEqual({ ...initialState, status: RequestStatus.Failed });
    });

    it.each([
      ['response', fetchFavorites.fulfilled([favorite], staleRequestId, undefined)],
      ['error', fetchFavorites.rejected(error, staleRequestId, undefined)],
    ])('should not let a stale %s change the pending list', (_scenario, action) => {
      expect(favorites.reducer(pendingState, action)).toBe(pendingState);
    });
  });

  describe('Changing a favorite', () => {
    it('should track a pending change by offer ID', () => {
      expect(favorites.reducer(initialState, changeAction).changeRequestIds).toEqual({ [favorite.id]: changeRequestId });
    });

    it.each([
      ['add', initialState, favorite, [favorite]],
      ['update', loadedState, { ...favorite, price: 240 }, [{ ...favorite, price: 240 }]],
      ['remove', loadedState, { ...favorite, isFavorite: false }, []],
      ['keep the list empty after removing', initialState, { ...favorite, isFavorite: false }, []],
    ])('should %s a favorite using the server response', (_scenario, state, response, expected) => {
      const changingState: FavoritesRequest = favorites.reducer(state, changeAction);
      const fulfilled: ReturnType<typeof changeFavoriteStatus.fulfilled> = changeFavoriteStatus.fulfilled(
        response,
        changeRequestId,
        favorite.id,
      );

      expect(favorites.reducer(changingState, fulfilled)).toEqual({ ...state, offers: expected });
    });

    it('should clear the pending change and keep the list after an error', () => {
      const changingState: FavoritesRequest = favorites.reducer(loadedState, changeAction);
      const action: ReturnType<typeof changeFavoriteStatus.rejected> = changeFavoriteStatus.rejected(error, changeRequestId, favorite.id);

      expect(favorites.reducer(changingState, action)).toEqual(loadedState);
    });

    it.each([
      ['response', changeFavoriteStatus.fulfilled(favorite, staleRequestId, favorite.id)],
      ['error', changeFavoriteStatus.rejected(error, staleRequestId, favorite.id)],
    ])('should not change the active update after a stale %s', (_scenario, action) => {
      const changingState: FavoritesRequest = favorites.reducer(loadedState, changeAction);

      expect(favorites.reducer(changingState, action)).toBe(changingState);
    });
  });

  describe('Session changes', () => {
    it.each([
      ['sign out', logout.fulfilled(undefined, 'logout', undefined)],
      ['a failed session check', checkAuthorizationStatus.rejected(error, 'check', undefined)],
    ])('should clear favorites after %s', (_scenario, action) => {
      expect(favorites.reducer(favorites.reducer(loadedState, changeAction), action)).toEqual(initialState);
    });

    it('should not clear favorites when a session check is aborted', () => {
      const action: ReturnType<typeof checkAuthorizationStatus.rejected> = checkAuthorizationStatus.rejected(
        new DOMException('Aborted', 'AbortError'),
        'check',
        undefined,
      );

      expect(favorites.reducer(loadedState, action)).toBe(loadedState);
    });
  });
});
