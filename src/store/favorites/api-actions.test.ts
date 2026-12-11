import { StatusCodes } from 'http-status-codes';
import { describe, expect, it, vi, type Mock } from 'vitest';
import { APIRoute } from '@six-cities/enums/api-route';
import { RequestStatus } from '@six-cities/enums/request-status';
import { makeOfferPreview } from '@six-cities/testing/mocks/offer-preview';
import { createTestStore, type TestStoreContext } from '@six-cities/testing/utils/test-store';
import { AUTHORIZED_USER, GUEST_USER } from '@six-cities/testing/mocks/user-state';
import type { FavoritesRequest } from '@six-cities/types/favorites-request';
import type { OfferPreview } from '@six-cities/types/offer-preview';
import { logout } from '../user/api-actions';
import { changeFavoriteStatus, fetchFavorites } from './api-actions';
import { favorites } from './favorites';

type ChangeFavoriteStatusRequest = ReturnType<ReturnType<typeof changeFavoriteStatus>>;
type FetchFavoritesRequest = ReturnType<ReturnType<typeof fetchFavorites>>;

describe('Favorites async actions', () => {
  const offer: OfferPreview = makeOfferPreview({ id: 'offer/1' });
  const favorite: ReturnType<typeof changeFavoriteStatus.fulfilled>['payload'] = { ...offer, isFavorite: true };
  const favoritePath: string = `${APIRoute.Favorite}/offer%2F1`;
  const loadedState: FavoritesRequest = { ...favorites.getInitialState(), status: RequestStatus.Succeeded };

  describe('fetchFavorites', () => {
    it('should load favorites for an authorized user', async () => {
      const { store, mockApi }: TestStoreContext = createTestStore({ user: AUTHORIZED_USER });
      mockApi.onGet(APIRoute.Favorite).reply(StatusCodes.OK, [favorite]);

      await expect(store.dispatch(fetchFavorites()).unwrap()).resolves.toEqual([favorite]);
    });

    it('should reject with the server error when loading favorites fails', async () => {
      const { store, mockApi }: TestStoreContext = createTestStore({ user: AUTHORIZED_USER });
      mockApi.onGet(APIRoute.Favorite).reply(StatusCodes.INTERNAL_SERVER_ERROR);

      const result: Awaited<FetchFavoritesRequest> = await store.dispatch(fetchFavorites());

      expect(result).toMatchObject({ error: { message: 'Request failed with status code 500' } });
    });

    it('should not fetch favorites for a guest', async () => {
      const { store, mockApi }: TestStoreContext = createTestStore({ user: GUEST_USER });

      const result: Awaited<FetchFavoritesRequest> = await store.dispatch(fetchFavorites());

      expect(result.meta).toMatchObject({ condition: true });
      expect(mockApi.history.get).toHaveLength(0);
    });

    it('should not start a second request while favorites are loading', async () => {
      const { store, mockApi }: TestStoreContext = createTestStore({ user: AUTHORIZED_USER });
      mockApi.onGet(APIRoute.Favorite).replyOnce(StatusCodes.OK, [favorite]);

      const firstRequest: FetchFavoritesRequest = store.dispatch(fetchFavorites());
      const duplicate: Awaited<FetchFavoritesRequest> = await store.dispatch(fetchFavorites());

      expect(duplicate.meta).toMatchObject({ condition: true });
      await firstRequest.unwrap();
      expect(mockApi.history.get).toHaveLength(1);
    });

    it('should not refresh a loaded list while a favorite is being updated', async () => {
      const { store, mockApi }: TestStoreContext = createTestStore({ user: AUTHORIZED_USER, favorites: loadedState });
      mockApi.onPost(`${favoritePath}/1`).reply(StatusCodes.OK, favorite);

      const updateRequest: ChangeFavoriteStatusRequest = store.dispatch(changeFavoriteStatus(offer.id));
      const refreshResult: Awaited<FetchFavoritesRequest> = await store.dispatch(fetchFavorites());

      expect(refreshResult.meta).toMatchObject({ condition: true });
      expect(mockApi.history.get).toHaveLength(0);
      await updateRequest.unwrap();
    });
  });

  describe('changeFavoriteStatus', () => {
    it.each([
      ['add', [], 1, favorite],
      ['remove', [favorite], 0, { ...favorite, isFavorite: false }],
    ])('should send a request to %s a favorite', async (_operation, offers, status, response) => {
      const { store, mockApi }: TestStoreContext = createTestStore({
        user: AUTHORIZED_USER,
        favorites: { ...loadedState, offers },
      });
      mockApi.onPost(`${favoritePath}/${status}`).reply(StatusCodes.OK, response);

      await expect(store.dispatch(changeFavoriteStatus(offer.id)).unwrap()).resolves.toEqual(response);
    });

    it('should reload a failed list before deciding whether to add or remove a favorite', async () => {
      const { store, mockApi }: TestStoreContext = createTestStore({
        user: AUTHORIZED_USER,
        favorites: { ...loadedState, status: RequestStatus.Failed },
      });
      const reloadList: Mock<[], [StatusCodes, OfferPreview[]]> = vi.fn(() => [StatusCodes.OK, [favorite]]);
      const removeFavorite: Mock<[], [StatusCodes, OfferPreview]> = vi.fn(() => [
        StatusCodes.OK,
        { ...favorite, isFavorite: false },
      ]);
      mockApi.onGet(APIRoute.Favorite).reply(reloadList);
      mockApi.onPost(`${favoritePath}/0`).reply(removeFavorite);

      await store.dispatch(changeFavoriteStatus(offer.id)).unwrap();

      expect(reloadList.mock.invocationCallOrder[0]).toBeLessThan(removeFavorite.mock.invocationCallOrder[0]);
    });

    it('should not send a favorite update if the session ends during list recovery', async () => {
      const { store, mockApi }: TestStoreContext = createTestStore({
        user: AUTHORIZED_USER,
        favorites: { ...loadedState, status: RequestStatus.Failed },
      });
      mockApi.onGet(APIRoute.Favorite).reply(() => {
        store.dispatch(logout.fulfilled(undefined, 'sign-out', undefined));
        return [StatusCodes.OK, [favorite]];
      });

      const request: ChangeFavoriteStatusRequest = store.dispatch(changeFavoriteStatus(offer.id));

      await expect(request.unwrap()).rejects.toMatchObject({ message: 'The favorite request is no longer active' });
      expect(mockApi.history.post).toHaveLength(0);
    });

    it('should not submit a second change for the same offer while the first is pending', async () => {
      const { store, mockApi }: TestStoreContext = createTestStore({ user: AUTHORIZED_USER, favorites: loadedState });
      mockApi.onPost(`${favoritePath}/1`).replyOnce(StatusCodes.OK, favorite);

      const firstRequest: ChangeFavoriteStatusRequest = store.dispatch(changeFavoriteStatus(offer.id));
      const duplicate: Awaited<ChangeFavoriteStatusRequest> = await store.dispatch(changeFavoriteStatus(offer.id));

      expect(duplicate.meta).toMatchObject({ condition: true });
      await firstRequest.unwrap();
      expect(mockApi.history.post).toHaveLength(1);
    });

    it('should reject with the server error when updating a favorite fails', async () => {
      const state: FavoritesRequest = { ...loadedState, offers: [favorite] };
      const { store, mockApi }: TestStoreContext = createTestStore({ user: AUTHORIZED_USER, favorites: state });
      mockApi.onPost(`${favoritePath}/0`).reply(StatusCodes.INTERNAL_SERVER_ERROR);

      const result: Awaited<ChangeFavoriteStatusRequest> = await store.dispatch(changeFavoriteStatus(offer.id));

      expect(result).toMatchObject({ error: { message: 'Request failed with status code 500' } });
    });
  });
});
