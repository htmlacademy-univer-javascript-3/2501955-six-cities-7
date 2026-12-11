import { describe, expect, it } from 'vitest';
import { AuthorizationStatus } from '@six-cities/enums/authorization-status';
import { AUTHORIZED_USER, GUEST_USER } from '@six-cities/testing/mocks/user-state';
import { checkAuthorizationStatus, login, logout } from './api-actions';
import { user } from './user';

describe('User reducer', () => {
  const requestId: string = 'session-request';
  const { email } = AUTHORIZED_USER;

  it('should start with an unknown session and no email', () => {
    expect(user.reducer(undefined, { type: 'unknown' })).toEqual({
      authorizationStatus: AuthorizationStatus.Unknown,
      email: null,
    });
  });

  it.each([
    ['session check', checkAuthorizationStatus.fulfilled(email, requestId, undefined)],
    ['sign in', login.fulfilled(email, requestId, { email, password: 'pass1' })],
  ])('should store the authorized user after a successful %s', (_scenario, action) => {
    expect(user.reducer(undefined, action)).toEqual(AUTHORIZED_USER);
  });

  it.each([
    ['failed session check', checkAuthorizationStatus.rejected(new Error('Unauthorized'), requestId, undefined)],
    ['successful sign out', logout.fulfilled(undefined, requestId, undefined)],
  ])('should clear the session after a %s', (_scenario, action) => {
    expect(user.reducer(AUTHORIZED_USER, action)).toEqual(GUEST_USER);
  });

  it('should not clear the session when a check is aborted', () => {
    const error: DOMException = new DOMException('Session check aborted', 'AbortError');

    expect(user.reducer(AUTHORIZED_USER, checkAuthorizationStatus.rejected(error, requestId, undefined)))
      .toEqual(AUTHORIZED_USER);
  });
});
