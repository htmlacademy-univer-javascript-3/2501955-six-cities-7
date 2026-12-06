import leaflet, { type Map as LeafletMap } from 'leaflet';
import { type RefObject, useEffect, useState } from 'react';
import type { OfferLocation } from '@six-cities/types/offer-location';

const MAP_TEMPLATE_URL: string = `https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png?key=${import.meta.env.VITE_CARTO_CDN_API_KEY}`;
const MAP_ATTRIBUTION: string = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';

export function useMap(
  mapRef: RefObject<HTMLElement>,
  center: OfferLocation
): LeafletMap | null {
  const [map, setMap] = useState<LeafletMap | null>(null);
  const { latitude, longitude, zoom }: OfferLocation = center;

  useEffect(() => {
    const container: HTMLElement | null = mapRef.current;
    if (!container) {
      return;
    }

    const instance: LeafletMap = leaflet.map(container);
    leaflet.tileLayer(MAP_TEMPLATE_URL, { attribution: MAP_ATTRIBUTION }).addTo(instance);
    setMap(instance);

    return () => {
      instance.remove();
    };
  }, [mapRef]);

  useEffect(() => {
    map?.setView([latitude, longitude], zoom);
  }, [map, latitude, longitude, zoom]);

  return map;
}
