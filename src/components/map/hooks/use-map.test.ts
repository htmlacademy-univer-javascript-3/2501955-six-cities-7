import leaflet, { type Map as LeafletMap } from 'leaflet';
import type { RefObject } from 'react';
import { renderHook, type RenderHookResult } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { OfferLocation } from '@six-cities/types/offer-location';
import { useMap } from './use-map';

type MapHook = RenderHookResult<RefObject<LeafletMap>, OfferLocation>;

describe('useMap', () => {
  const center: OfferLocation = { latitude: 48.8566, longitude: 2.3522, zoom: 12 };

  function renderMapHook(container: HTMLElement | null): MapHook {
    const ref: RefObject<HTMLElement> = { current: container };
    return renderHook((location: OfferLocation) => useMap(ref, location), { initialProps: center });
  }

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should skip initialization without a map container', () => {
    vi.spyOn(leaflet, 'map');

    renderMapHook(null);

    expect(leaflet.map).not.toHaveBeenCalled();
  });

  it('should initialize Leaflet for the supplied container', () => {
    const container: HTMLElement = document.createElement('section');
    const { result } = renderMapHook(container);

    expect(result.current.current?.getContainer()).toBe(container);
  });

  it('should update the center and zoom on the same Leaflet map', () => {
    const { result, rerender } = renderMapHook(document.createElement('section'));
    const instance: LeafletMap | null = result.current.current;
    const nextCenter: OfferLocation = { latitude: 52.52, longitude: 13.405, zoom: 9 };

    rerender(nextCenter);

    expect(result.current.current).toBe(instance);
    expect(instance?.getCenter().equals(leaflet.latLng(nextCenter.latitude, nextCenter.longitude))).toBe(true);
    expect(instance?.getZoom()).toBe(nextCenter.zoom);
  });

  it('should release the map instance when unmounted', () => {
    vi.spyOn(leaflet.Map.prototype, 'remove');
    const { result, unmount } = renderMapHook(document.createElement('section'));

    unmount();

    expect(leaflet.Map.prototype.remove).toHaveBeenCalledTimes(1);
    expect(result.current.current).toBeNull();
  });
});
