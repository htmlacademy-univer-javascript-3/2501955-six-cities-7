import { waitFor } from '@testing-library/react';
import axios, { type AxiosInstance } from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { StatusCodes } from 'http-status-codes';
import type { ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import { APIRoute } from './enums/api-route';
import { RequestStatus } from './enums/request-status';
import { createAPI } from './services/api';
import { GUEST_USER } from './testing/mocks/user-state';

vi.mock('react-dom/client', () => ({ createRoot: vi.fn() }));
vi.mock('./components/app/app', () => ({ default: () => null }));
vi.mock('./services/api', () => ({ createAPI: vi.fn() }));
vi.mock('./services/auth-token', () => ({ dropAuthToken: vi.fn() }));

describe('Application startup', () => {
  let mountNode: HTMLDivElement;
  let mockApi: MockAdapter;
  let renderRoot: Mock<[ReactNode], void>;

  beforeEach(() => {
    vi.resetModules();
    renderRoot = vi.fn();
    vi.mocked(createRoot).mockReset().mockReturnValue({ render: renderRoot, unmount: vi.fn() });
    mountNode = document.createElement('div');
    mountNode.id = 'root';
    document.body.appendChild(mountNode);

    const api: AxiosInstance = axios.create();
    mockApi = new MockAdapter(api, { onNoMatch: 'throwException' });
    mockApi.onGet(APIRoute.Offers).reply(StatusCodes.OK, []);
    mockApi.onGet(APIRoute.Login).reply(StatusCodes.UNAUTHORIZED);
    vi.mocked(createAPI).mockReturnValue(api);
  });

  afterEach(() => {
    mountNode.remove();
    mockApi.restore();
  });

  async function startApplication(): Promise<void> {
    await import('./index');
    const { store } = await import('./store');
    await waitFor(() => expect(store.getState()).toMatchObject({
      offers: { status: RequestStatus.Succeeded },
      user: GUEST_USER,
    }));
  }

  it('should mount React into the root element', async () => {
    await startApplication();

    expect(createRoot).toHaveBeenCalledWith(mountNode);
    expect(renderRoot).toHaveBeenCalledTimes(1);
  });

  it('should request offers and check the session on startup', async () => {
    await startApplication();

    expect(mockApi.history.get.map(({ url }) => url)).toEqual([APIRoute.Offers, APIRoute.Login]);
  });
});
