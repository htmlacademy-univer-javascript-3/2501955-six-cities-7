import leaflet, { type Map as LeafletMap } from 'leaflet';
import { type RefObject, useEffect, useRef } from 'react';
import type { OfferLocation } from '@six-cities/types/offer-location';

const MAP_TEMPLATE_URL: string = `https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png?key=${import.meta.env.VITE_CARTO_CDN_API_KEY}`;
const MAP_ATTRIBUTION: string = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';

export function useMap(
  containerRef: RefObject<HTMLElement>,
  center: OfferLocation
): RefObject<LeafletMap> {
  const mapInstanceRef = useRef<LeafletMap | null>(null);
  const { latitude, longitude, zoom }: OfferLocation = center;

  useEffect(() => {
    const container: HTMLElement | null = containerRef.current;
    if (!container) {
      return;
    }

    const instance: LeafletMap = leaflet.map(container);
    leaflet.tileLayer(MAP_TEMPLATE_URL, { attribution: MAP_ATTRIBUTION }).addTo(instance);
    mapInstanceRef.current = instance;

    return () => {
      mapInstanceRef.current = null;
      instance.remove();
    };
  }, [containerRef]);

  useEffect(() => {
    mapInstanceRef.current?.setView([latitude, longitude], zoom);
  }, [latitude, longitude, zoom]);

  return mapInstanceRef;
}
