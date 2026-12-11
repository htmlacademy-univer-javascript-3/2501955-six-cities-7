import { waitFor } from '@testing-library/react';
import { StatusCodes } from 'http-status-codes';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { APIRoute } from '@six-cities/enums/api-route';
import { createTestStore, type TestStoreContext } from '@six-cities/testing/utils/create-test-store';
import { AUTHORIZED_USER } from '@six-cities/testing/mocks/user-state';
import { checkAuthorizationStatus, login, logout } from '../user/api-actions';
import { sessionListener } from './session-listener';

describe('Session listener middleware', () => {
  const { email } = AUTHORIZED_USER;
  const credentials: Parameters<typeof login>[0] = { email, password: 'pass1' };
  const replyToFavorites: ReturnType<typeof vi.fn<[], [StatusCodes, []]>> = vi.fn(() => [StatusCodes.OK, []]);
  let context: TestStoreContext;

  beforeEach(() => {
    context = createTestStore({}, [sessionListener.middleware]);
    replyToFavorites.mockClear();
    context.mockApi.onGet(APIRoute.Favorite).reply(replyToFavorites);
  });

  afterEach(() => {
    context.mockApi.restore();
  });

  it.each([
    ['session check', checkAuthorizationStatus.fulfilled(email, 'session-check', undefined)],
    ['sign in', login.fulfilled(email, 'login', credentials)],
  ])('should load favorites after a successful %s', async (_scenario, action) => {
    context.store.dispatch(action);

    await waitFor(() => expect(replyToFavorites).toHaveBeenCalledTimes(1));
  });

  it.each([
    ['a failed session check', checkAuthorizationStatus.rejected(new Error('Unauthorized'), 'session-check', undefined)],
    ['a failed sign in', login.rejected(new Error('Invalid credentials'), 'login', credentials)],
    ['sign out', logout.fulfilled(undefined, 'logout', undefined)],
  ])('should not load favorites after %s', (_scenario, action) => {
    context.store.dispatch(action);

    expect(replyToFavorites).not.toHaveBeenCalled();
  });
});
