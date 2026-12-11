import type { AxiosInstance } from 'axios';
import { StatusCodes } from 'http-status-codes';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { APIRoute } from '@six-cities/enums/api-route';
import * as authToken from '@six-cities/services/auth-token';
import { AUTHORIZED_USER } from '@six-cities/testing/mocks/user-state';
import { createTestStore, type TestStoreContext } from '@six-cities/testing/utils/create-test-store';
import type { AuthorizationData } from '@six-cities/types/authorization-data';
import type { UserData } from '@six-cities/types/user-data';
import { checkAuthorizationStatus, login, logout } from './api-actions';

describe('User async actions', () => {
  const credentials: AuthorizationData = { email: AUTHORIZED_USER.email, password: 'pass1' };
  const userData: UserData = { email: credentials.email, token: 'test-token' };
  let context: TestStoreContext;
  let api: AxiosInstance;

  beforeEach(() => {
    vi.spyOn(authToken, 'dropAuthToken').mockImplementation(() => undefined);
    vi.spyOn(authToken, 'saveAuthToken').mockImplementation(() => undefined);
    context = createTestStore();
    api = context.store.dispatch((_dispatch, _getState, client) => client);
  });

  afterEach(() => {
    context.mockApi.restore();
    vi.restoreAllMocks();
  });

  describe('checkAuthorizationStatus', () => {
    it('should return the session email on success', async () => {
      context.mockApi.onGet(APIRoute.Login).reply(StatusCodes.OK, userData);

      await expect(context.store.dispatch(checkAuthorizationStatus()).unwrap()).resolves.toBe(userData.email);
    });

    it('should remove the stored token after a failed session check', async () => {
      context.mockApi.onGet(APIRoute.Login).reply(StatusCodes.UNAUTHORIZED);

      await expect(context.store.dispatch(checkAuthorizationStatus()).unwrap()).rejects.toMatchObject({
        message: 'Request failed with status code 401',
      });
      expect(authToken.dropAuthToken).toHaveBeenCalledTimes(1);
    });

    it('should not remove the token when the session check is aborted', async () => {
      vi.spyOn(api, 'get').mockRejectedValueOnce(new Error('aborted request'));
      const request: ReturnType<ReturnType<typeof checkAuthorizationStatus>> = context.store.dispatch(checkAuthorizationStatus());

      request.abort();

      await expect(request.unwrap()).rejects.toMatchObject({ name: 'AbortError' });
      expect(authToken.dropAuthToken).not.toHaveBeenCalled();
    });
  });

  describe('login', () => {
    it('should return the authorized email after sending the credentials', async () => {
      context.mockApi.onPost(APIRoute.Login, credentials).reply(StatusCodes.OK, userData);

      await expect(context.store.dispatch(login(credentials)).unwrap()).resolves.toBe(userData.email);
    });

    it('should save the token from the server response', async () => {
      context.mockApi.onPost(APIRoute.Login, credentials).reply(StatusCodes.OK, userData);

      await context.store.dispatch(login(credentials)).unwrap();

      expect(authToken.saveAuthToken).toHaveBeenCalledWith(userData.token);
    });

    it('should not save a token after an aborted sign-in', async () => {
      vi.spyOn(api, 'post').mockResolvedValueOnce({ data: userData });
      const request: ReturnType<ReturnType<typeof login>> = context.store.dispatch(login(credentials));

      request.abort();

      await expect(request.unwrap()).rejects.toMatchObject({ name: 'AbortError' });
      expect(authToken.saveAuthToken).not.toHaveBeenCalled();
    });

    it('should report invalid credentials for HTTP 400', async () => {
      context.mockApi.onPost(APIRoute.Login, credentials).reply(StatusCodes.BAD_REQUEST);

      await expect(context.store.dispatch(login(credentials)).unwrap()).rejects.toBe('Invalid email or password');
    });

    it('should reject with the server error on HTTP 500', async () => {
      context.mockApi.onPost(APIRoute.Login, credentials).reply(StatusCodes.INTERNAL_SERVER_ERROR);

      await expect(context.store.dispatch(login(credentials)).unwrap()).rejects.toMatchObject({
        message: 'Request failed with status code 500',
      });
    });
  });

  describe('logout', () => {
    it.each([
      StatusCodes.NO_CONTENT,
      StatusCodes.UNAUTHORIZED
    ])('should remove the token after HTTP %s', async (status) => {
      context.mockApi.onDelete(APIRoute.Logout).reply(status);

      await context.store.dispatch(logout()).unwrap();

      expect(authToken.dropAuthToken).toHaveBeenCalledTimes(1);
    });

    it('should keep the token on HTTP 500', async () => {
      context.mockApi.onDelete(APIRoute.Logout).reply(StatusCodes.INTERNAL_SERVER_ERROR);

      await expect(context.store.dispatch(logout()).unwrap()).rejects.toMatchObject({ message: 'Request failed with status code 500' });
      expect(authToken.dropAuthToken).not.toHaveBeenCalled();
    });

    it('should keep the token after a non-Axios failure', async () => {
      vi.spyOn(api, 'delete').mockRejectedValueOnce(new Error('Unexpected error'));

      await expect(context.store.dispatch(logout()).unwrap()).rejects.toMatchObject({ message: 'Unexpected error' });
      expect(authToken.dropAuthToken).not.toHaveBeenCalled();
    });

    it('should not drop a token after an aborted sign-out', async () => {
      vi.spyOn(api, 'delete').mockResolvedValueOnce({ status: StatusCodes.NO_CONTENT });
      const request: ReturnType<ReturnType<typeof logout>> = context.store.dispatch(logout());

      request.abort();

      await expect(request.unwrap()).rejects.toMatchObject({ name: 'AbortError' });
      expect(authToken.dropAuthToken).not.toHaveBeenCalled();
    });
  });
});
