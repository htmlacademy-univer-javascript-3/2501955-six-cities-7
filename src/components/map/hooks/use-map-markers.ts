import leaflet, { type Map as LeafletMap, type Marker as LeafletMarker } from 'leaflet';
import { useEffect, useRef, type RefObject } from 'react';
import type { MapPoint } from '@six-cities/types/map-point';
import { MAP_ACTIVE_MARKER } from '../constants/map-active-marker';
import { MAP_DEFAULT_MARKER } from '../constants/map-default-marker';

export function useMapMarkers(
  mapInstanceRef: RefObject<LeafletMap>,
  points: readonly MapPoint[],
  activePointId: string | null,
): void {
  const markersRef = useRef<Map<string, LeafletMarker> | null>(null);
  const activeMarkerIdRef = useRef<string | null>(null);

  useEffect(() => {
    const map: LeafletMap | null = mapInstanceRef.current;
    if (!map) {
      return;
    }

    const markers: Map<string, LeafletMarker> = new Map();
    points.forEach(({ id, latitude, longitude }) => {
      markers.set(id, leaflet.marker([latitude, longitude], { icon: MAP_DEFAULT_MARKER }).addTo(map));
    });
    markersRef.current = markers;

    return () => {
      markers.forEach((marker) => marker.remove());
      markersRef.current = null;
      activeMarkerIdRef.current = null;
    };
  }, [mapInstanceRef, points]);

  useEffect(() => {
    const markers: Map<string, LeafletMarker> | null = markersRef.current;
    const previousId: string | null = activeMarkerIdRef.current;

    if (!markers || previousId === activePointId) {
      return;
    }

    if (previousId !== null) {
      markers.get(previousId)?.setIcon(MAP_DEFAULT_MARKER);
    }
    if (activePointId !== null) {
      markers.get(activePointId)?.setIcon(MAP_ACTIVE_MARKER);
    }
    activeMarkerIdRef.current = activePointId;
  }, [points, activePointId]);
}
