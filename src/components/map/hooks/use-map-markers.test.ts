import { renderHook, type RenderHookResult } from '@testing-library/react';
import leaflet, { type Map as LeafletMap, type Marker as LeafletMarker } from 'leaflet';
import type { RefObject } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { MapPoint } from '@six-cities/types/map-point';
import { MAP_ACTIVE_MARKER } from '../constants/map-active-marker';
import { MAP_DEFAULT_MARKER } from '../constants/map-default-marker';
import { useMapMarkers } from './use-map-markers';

type MarkerProps = { points: readonly MapPoint[]; activePointId: string | null };
type MarkerHook = RenderHookResult<void, MarkerProps>;

describe('useMapMarkers', () => {
  const points: MapPoint[] = [
    { id: 'first', latitude: 48.85, longitude: 2.35, zoom: 12 },
    { id: 'second', latitude: 48.86, longitude: 2.36, zoom: 12 },
  ];
  let map: LeafletMap;

  beforeEach(() => {
    map = leaflet.map(document.createElement('section')).setView([48.85, 2.35], 12);
  });

  afterEach(() => {
    map.remove();
    vi.restoreAllMocks();
  });

  function renderMarkers(activePointId: string | null = null, instance: LeafletMap | null = map): MarkerHook {
    const ref: RefObject<LeafletMap> = { current: instance };
    return renderHook<void, MarkerProps>(
      (props: MarkerProps) => useMapMarkers(ref, props.points, props.activePointId),
      { initialProps: { points, activePointId } },
    );
  }

  function getMarkers(): LeafletMarker[] {
    const markers: LeafletMarker[] = [];
    map.eachLayer((layer) => {
      if (layer instanceof leaflet.Marker) {
        markers.push(layer);
      }
    });
    return markers;
  }

  it('should not create markers without a Leaflet map', () => {
    vi.spyOn(leaflet, 'marker');

    renderMarkers('first', null);

    expect(leaflet.marker).not.toHaveBeenCalled();
  });

  it('should create a marker at each supplied point', () => {
    renderMarkers();

    expect(getMarkers().map((marker) => marker.getLatLng())).toEqual(points.map(({ latitude, longitude }) => (
      leaflet.latLng(latitude, longitude)
    )));
  });

  it('should move the active icon to a different marker', () => {
    const { rerender } = renderMarkers('first');

    rerender({ points, activePointId: 'second' });

    expect(getMarkers().map((marker) => marker.options.icon)).toEqual([MAP_DEFAULT_MARKER, MAP_ACTIVE_MARKER]);
  });

  it('should restore the default icon when no point is active', () => {
    const { rerender } = renderMarkers('first');

    rerender({ points, activePointId: null });

    expect(getMarkers().map((marker) => marker.options.icon)).toEqual([MAP_DEFAULT_MARKER, MAP_DEFAULT_MARKER]);
  });

  it('should keep default icons when the requested point is absent', () => {
    renderMarkers('unknown');

    expect(getMarkers().map((marker) => marker.options.icon)).toEqual([MAP_DEFAULT_MARKER, MAP_DEFAULT_MARKER]);
  });

  it('should replace the markers when the points change', () => {
    const { rerender } = renderMarkers();

    rerender({ points: [points[1]], activePointId: null });

    expect(getMarkers().map((marker) => marker.getLatLng())).toEqual([leaflet.latLng(points[1].latitude, points[1].longitude)]);
  });

  it('should remove the markers when unmounted', () => {
    const { unmount } = renderMarkers();

    unmount();

    expect(getMarkers()).toEqual([]);
  });
});
