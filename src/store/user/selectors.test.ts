import { describe, expect, it } from 'vitest';
import { AuthorizationStatus } from '@six-cities/enums/authorization-status';
import { makeAppState } from '@six-cities/testing/mocks/make-app-state';
import { AUTHORIZED_USER, GUEST_USER } from '@six-cities/testing/mocks/user-state';
import type { AppState } from '@six-cities/types/app-state';
import { getAuthorizationStatus, getIsAuthorized, getUser } from './selectors';

describe('User selectors', () => {
  describe('getUser', () => {
    it('should return the stored user', () => {
      const state: AppState = makeAppState({ user: AUTHORIZED_USER });

      expect(getUser(state)).toEqual(AUTHORIZED_USER);
    });
  });

  describe('getAuthorizationStatus', () => {
    it('should return the stored authorization status', () => {
      const state: AppState = makeAppState({ user: GUEST_USER });

      expect(getAuthorizationStatus(state)).toBe(AuthorizationStatus.NoAuth);
    });
  });

  describe('getIsAuthorized', () => {
    it.each([
      ['an authorized user', AUTHORIZED_USER, true],
      ['a guest', GUEST_USER, false],
      ['an unknown session', { ...GUEST_USER, authorizationStatus: AuthorizationStatus.Unknown }, false],
    ])('should report the authorization of %s', (_scenario, user, expected) => {
      const state: AppState = makeAppState({ user });

      expect(getIsAuthorized(state)).toBe(expected);
    });
  });
});
