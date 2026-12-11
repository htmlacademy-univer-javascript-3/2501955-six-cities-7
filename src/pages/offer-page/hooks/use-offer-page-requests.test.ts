import { act, renderHook, type RenderHookResult } from '@testing-library/react';
import { StatusCodes } from 'http-status-codes';
import { describe, expect, it } from 'vitest';
import { APIRoute } from '@six-cities/enums/api-route';
import { createDeferredPromise } from '@six-cities/testing/utils/create-deferred-promise';
import { createTestProviders } from '@six-cities/testing/utils/create-test-providers';
import { useOfferPageRequests } from './use-offer-page-requests';

type HookProps = { offerId?: string };
type OfferRequestsHook = RenderHookResult<void, HookProps>;
type RequestsContext = ReturnType<typeof createTestProviders> & OfferRequestsHook & {
  resolveRequests: () => Promise<void>;
};

describe('useOfferPageRequests', () => {
  const firstId: string = 'first-offer';
  const secondId: string = 'second-offer';

  function renderRequests(offerId?: string): RequestsContext {
    const providers: ReturnType<typeof createTestProviders> = createTestProviders();
    const response: ReturnType<typeof createDeferredPromise<[StatusCodes, null]>> = createDeferredPromise();
    providers.mockApi.onGet().reply(() => response.promise);

    return {
      ...providers,
      ...renderHook<void, HookProps>(({ offerId: id }: HookProps) => useOfferPageRequests(id), {
        wrapper: providers.wrapper,
        initialProps: { offerId },
      }),
      resolveRequests: () => act(async () => {
        response.resolve([StatusCodes.OK, null]);
        await response.promise;
      }),
    };
  }

  it('should skip requests when the route has no offer ID', () => {
    const { mockApi } = renderRequests();

    expect(mockApi.history.get).toHaveLength(0);
  });

  it('should request details, nearby offers and reviews for the selected offer', async () => {
    const { mockApi, unmount, resolveRequests } = renderRequests(firstId);

    expect(mockApi.history.get.map(({ url }) => url)).toEqual([
      `${APIRoute.Offers}/${firstId}`, `${APIRoute.Offers}/${firstId}/nearby`, `${APIRoute.Comments}/${firstId}`,
    ]);

    unmount();
    await resolveRequests();
  });

  it('should abort all three requests when unmounted', async () => {
    const { mockApi, unmount, resolveRequests } = renderRequests(firstId);
    unmount();

    expect(mockApi.history.get.map(({ signal }) => signal?.aborted)).toEqual([true, true, true]);
    await resolveRequests();
  });

  it('should clear the active offer request when unmounted', async () => {
    const { store, unmount, resolveRequests } = renderRequests(firstId);
    expect(store.getState().currentOffer?.offerId).toBe(firstId);

    unmount();

    expect(store.getState().currentOffer).toBeNull();
    await resolveRequests();
  });

  it('should abort the previous requests and start new ones when the offer ID changes', async () => {
    const { mockApi, rerender, unmount, resolveRequests } = renderRequests(firstId);

    rerender({ offerId: secondId });

    const previousRequests: typeof mockApi.history.get = mockApi.history.get.slice(0, 3);
    const currentRequests: typeof mockApi.history.get = mockApi.history.get.slice(3);
    expect(previousRequests.map(({ signal }) => signal?.aborted)).toEqual([true, true, true]);
    expect(currentRequests.map(({ url }) => url)).toEqual([
      `${APIRoute.Offers}/${secondId}`, `${APIRoute.Offers}/${secondId}/nearby`, `${APIRoute.Comments}/${secondId}`,
    ]);
    expect(currentRequests.map(({ signal }) => signal?.aborted)).toEqual([false, false, false]);

    unmount();
    await resolveRequests();
  });
});
