import type { AxiosInstance } from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { StatusCodes } from 'http-status-codes';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { APIRoute } from '@six-cities/enums/api-route';
import { createAPI } from './api';
import * as authToken from './auth-token';

describe('API service', () => {
  describe('createAPI', () => {
    const backendUrl: string = 'https://six-cities.example';
    const token: string = 'test-token';
    let api: AxiosInstance;
    let mockApi: MockAdapter;

    beforeEach(() => {
      vi.stubEnv('VITE_BACKEND_URL', backendUrl);
      vi.spyOn(authToken, 'getAuthToken').mockReturnValue('');
      api = createAPI();
      mockApi = new MockAdapter(api, { onNoMatch: 'throwException' });
      mockApi.onGet(APIRoute.Offers).reply(StatusCodes.OK, []);
    });

    afterEach(() => {
      mockApi.restore();
      vi.unstubAllEnvs();
      vi.restoreAllMocks();
    });

    it('should configure the API URL and request timeout', () => {
      expect(api.defaults).toMatchObject({ baseURL: backendUrl, timeout: 5000 });
    });

    it('should attach the current auth token to a request', async () => {
      vi.mocked(authToken.getAuthToken).mockReturnValue(token);

      await api.get(APIRoute.Offers);

      expect(mockApi.history.get[0].headers?.['X-Token']).toBe(token);
    });

    it('should not attach the auth header when there is no token', async () => {
      await api.get(APIRoute.Offers);

      expect(mockApi.history.get[0].headers?.['X-Token']).toBeUndefined();
    });
  });
});
