import { act, renderHook, waitFor, type RenderHookResult } from '@testing-library/react';
import { StatusCodes } from 'http-status-codes';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { APIRoute } from '@six-cities/enums/api-route';
import { AUTHORIZED_USER } from '@six-cities/testing/mocks/user-state';
import { createDeferredPromise } from '@six-cities/testing/utils/create-deferred-promise';
import { createTestProviders } from '@six-cities/testing/utils/create-test-providers';
import { useSignOut } from './use-sign-out';

vi.mock('@six-cities/services/auth-token', () => ({ dropAuthToken: vi.fn() }));

type SignOutContext = RenderHookResult<ReturnType<typeof useSignOut>, unknown> & ReturnType<typeof createTestProviders>;

describe('useSignOut', () => {
  let context: SignOutContext;

  beforeEach(() => {
    const providers: ReturnType<typeof createTestProviders> = createTestProviders({ user: AUTHORIZED_USER });
    context = { ...providers, ...renderHook(useSignOut, providers) };
  });

  it('should clear the pending state on successful sign-out', async () => {
    context.mockApi.onDelete(APIRoute.Logout).reply(StatusCodes.NO_CONTENT);

    act(() => context.result.current.handleSignOut());

    expect(context.result.current.isSigningOut).toBe(true);
    await waitFor(() => expect(context.result.current).toMatchObject({ isSigningOut: false, hasSignOutError: false }));
  });

  it('should report the error when sign-out fails', async () => {
    context.mockApi.onDelete(APIRoute.Logout).reply(StatusCodes.INTERNAL_SERVER_ERROR);

    act(() => context.result.current.handleSignOut());

    await waitFor(() => expect(context.result.current.hasSignOutError).toBe(true));
  });

  it('should not repeat a sign-out request while it is pending', async () => {
    const response: ReturnType<typeof createDeferredPromise<[StatusCodes]>> = createDeferredPromise();
    context.mockApi.onDelete(APIRoute.Logout).reply(() => response.promise);

    act(() => context.result.current.handleSignOut());
    act(() => context.result.current.handleSignOut());

    expect(context.mockApi.history.delete).toHaveLength(1);
    await act(async () => {
      response.resolve([StatusCodes.NO_CONTENT]);
      await response.promise;
    });
  });
});
