import { act, renderHook, waitFor, type RenderHookResult } from '@testing-library/react';
import { StatusCodes } from 'http-status-codes';
import { describe, expect, it, vi } from 'vitest';
import { APIRoute } from '@six-cities/enums/api-route';
import { AUTHORIZED_USER } from '@six-cities/testing/mocks/user-state';
import { createDeferredPromise } from '@six-cities/testing/utils/create-deferred-promise';
import { createTestProviders } from '@six-cities/testing/utils/create-test-providers';
import { submitForm } from '@six-cities/testing/utils/submit-form';
import type { AuthorizationData } from '@six-cities/types/authorization-data';
import type { UserData } from '@six-cities/types/user-data';
import { useLoginForm } from './use-login-form';

vi.mock('@six-cities/services/auth-token', () => ({ saveAuthToken: vi.fn() }));

type LoginHook = RenderHookResult<ReturnType<typeof useLoginForm>, unknown>;
type LoginContext = LoginHook & ReturnType<typeof createTestProviders>;

describe('useLoginForm', () => {
  const credentials: AuthorizationData = { email: AUTHORIZED_USER.email, password: 'pass1' };
  const userData: UserData = { email: credentials.email, token: 'test-token' };

  function renderLogin(data?: AuthorizationData): LoginContext {
    const providers: ReturnType<typeof createTestProviders> = createTestProviders();
    const hook: LoginHook = renderHook(useLoginForm, providers);

    if (data) {
      const emailInput: HTMLInputElement = document.createElement('input');
      const passwordInput: HTMLInputElement = document.createElement('input');
      emailInput.value = data.email;
      passwordInput.value = data.password;
      Object.assign(hook.result.current.emailRef, { current: emailInput });
      Object.assign(hook.result.current.passwordRef, { current: passwordInput });
    }

    return { ...providers, ...hook };
  }

  function mockPendingLogin({ mockApi }: LoginContext): () => Promise<void> {
    const response: ReturnType<typeof createDeferredPromise<[StatusCodes, UserData]>> = createDeferredPromise();
    mockApi.onPost(APIRoute.Login, credentials).reply(() => response.promise);

    return () => act(async () => {
      response.resolve([StatusCodes.OK, userData]);
      await response.promise;
    });
  }

  it('should require both inputs to be mounted before submitting', () => {
    const hook: LoginContext = renderLogin();

    submitForm(hook.result.current.handleSubmit);

    expect(hook.result.current.loginError).toBe('Email and password are required');
  });

  it.each(['letters', '123456', 'пароль1'])('should reject the password %s without sending it', (password) => {
    const hook: LoginContext = renderLogin({ ...credentials, password });

    submitForm(hook.result.current.handleSubmit);

    expect(hook.result.current.loginError).toBe('Password must contain at least one Latin letter and one digit');
    expect(hook.mockApi.history.post).toHaveLength(0);
  });

  it('should send the credentials and clear the pending state on success', async () => {
    const hook: LoginContext = renderLogin(credentials);
    hook.mockApi.onPost(APIRoute.Login, credentials).reply(StatusCodes.OK, userData);

    submitForm(hook.result.current.handleSubmit);

    expect(hook.result.current.isSubmitting).toBe(true);
    await waitFor(() => expect(hook.result.current.isSubmitting).toBe(false));
    expect(hook.result.current.loginError).toBeNull();
  });

  it.each([
    [StatusCodes.BAD_REQUEST, 'Invalid email or password'],
    [StatusCodes.INTERNAL_SERVER_ERROR, 'Could not sign in. Please try again later'],
  ])('should show a sign-in error for HTTP %s', async (status, error) => {
    const hook: LoginContext = renderLogin(credentials);
    hook.mockApi.onPost(APIRoute.Login, credentials).reply(status);

    submitForm(hook.result.current.handleSubmit);

    await waitFor(() => expect(hook.result.current.loginError).toBe(error));
  });

  it('should not submit a second request while sign-in is pending', async () => {
    const hook: LoginContext = renderLogin(credentials);
    const resolveLogin: () => Promise<void> = mockPendingLogin(hook);

    submitForm(hook.result.current.handleSubmit);
    submitForm(hook.result.current.handleSubmit);

    expect(hook.mockApi.history.post).toHaveLength(1);
    await resolveLogin();
  });

  it('should abort a pending sign-in request when unmounted', async () => {
    const hook: LoginContext = renderLogin(credentials);
    const resolveLogin: () => Promise<void> = mockPendingLogin(hook);
    submitForm(hook.result.current.handleSubmit);

    hook.unmount();

    expect(hook.mockApi.history.post[0]?.signal?.aborted).toBe(true);
    await resolveLogin();
  });
});
