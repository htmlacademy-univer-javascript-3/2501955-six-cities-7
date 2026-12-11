import { beforeEach, describe, expect, it } from 'vitest';
import { CityName } from '@six-cities/enums/city-name';
import { RequestStatus } from '@six-cities/enums/request-status';
import { makeAppState } from '@six-cities/testing/mocks/make-app-state';
import { makeOfferPreview } from '@six-cities/testing/mocks/make-offer-preview';
import { AUTHORIZED_USER, GUEST_USER } from '@six-cities/testing/mocks/user-state';
import type { AppState } from '@six-cities/types/app-state';
import type { OfferPreview } from '@six-cities/types/offer-preview';
import {
  getCanChangeFavoriteStatus,
  getFavoriteChangeRequestId,
  getFavoritesByCity,
  getFavoritesCount,
  getFavoritesStatus,
  getHasPendingFavoriteChanges,
  getIsFavorite,
  getIsFavoritesEmpty,
} from './selectors';

describe('Favorites selectors', () => {
  const first: OfferPreview = makeOfferPreview();
  const second: OfferPreview = makeOfferPreview({ id: 'offer-2', city: { ...first.city, name: CityName.Amsterdam } });
  const third: OfferPreview = makeOfferPreview({ id: 'offer-3' });
  const requestId: string = 'favorite-request';
  let state: AppState;

  beforeEach(() => {
    state = makeAppState();
    state.favorites = { ...state.favorites };
  });

  describe('getFavoritesByCity', () => {
    it('should group the offers by city', () => {
      state.favorites.offers = [first, second, third];

      expect(getFavoritesByCity(state)).toEqual([
        { cityName: CityName.Paris, offers: [first, third] },
        { cityName: CityName.Amsterdam, offers: [second] },
      ]);
    });
  });

  describe('getFavoritesCount', () => {
    it.each([
      ['an empty list', [], 0],
      ['a list with multiple cities', [first, second, third], 3],
    ])('should count offers in %s', (_scenario, offers, count) => {
      state.favorites.offers = offers;

      expect(getFavoritesCount(state)).toBe(count);
    });
  });

  describe('getFavoritesStatus', () => {
    it('should return the current request status', () => {
      state.favorites.status = RequestStatus.Failed;

      expect(getFavoritesStatus(state)).toBe(RequestStatus.Failed);
    });
  });

  describe('getIsFavorite', () => {
    it.each([
      [second.id, true],
      ['unknown-offer', false]
    ])('should report membership for offer %s', (offerId, expected) => {
      state.favorites.offers = [first, second];

      expect(getIsFavorite(state, offerId)).toBe(expected);
    });
  });

  describe('getIsFavoritesEmpty', () => {
    it.each([
      ['before loading', RequestStatus.Idle, [], false],
      ['after loading no offers', RequestStatus.Succeeded, [], true],
      ['after loading saved offers', RequestStatus.Succeeded, [first], false],
    ])('should report whether the loaded list is empty %s', (_scenario, status, offers, expected) => {
      state.favorites.status = status;
      state.favorites.offers = offers;

      expect(getIsFavoritesEmpty(state)).toBe(expected);
    });
  });

  describe('getFavoriteChangeRequestId', () => {
    it.each([
      [first.id, requestId],
      [second.id, undefined]
    ])('should look up the request for offer %s', (offerId, expected) => {
      state.favorites.changeRequestIds = { [first.id]: requestId };

      expect(getFavoriteChangeRequestId(state, offerId)).toBe(expected);
    });
  });

  describe('getHasPendingFavoriteChanges', () => {
    it.each([
      ['no active request', {}, false],
      ['an active request', { [first.id]: requestId }, true],
    ])('should report pending changes with %s', (_scenario, changeRequestIds, expected) => {
      state.favorites.changeRequestIds = changeRequestIds;

      expect(getHasPendingFavoriteChanges(state)).toBe(expected);
    });
  });

  describe('getCanChangeFavoriteStatus', () => {
    it.each([
      ['the list is ready', AUTHORIZED_USER, RequestStatus.Succeeded, {}, true],
      ['the list can be retried', AUTHORIZED_USER, RequestStatus.Failed, {}, true],
      ['the list is still loading', AUTHORIZED_USER, RequestStatus.Pending, {}, false],
      ['the offer has a pending update', AUTHORIZED_USER, RequestStatus.Succeeded, { [first.id]: requestId }, false],
      ['the user is a guest', GUEST_USER, RequestStatus.Succeeded, {}, false],
    ])('should report if the offer can be updated when %s', (_scenario, user, status, changeRequestIds, expected) => {
      state.user = user;
      state.favorites.status = status;
      state.favorites.changeRequestIds = changeRequestIds;

      expect(getCanChangeFavoriteStatus(state, first.id)).toBe(expected);
    });
  });
});
