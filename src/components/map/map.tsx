import type { Map as LeafletMap } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { memo, useRef, type ReactElement, type RefObject } from 'react';
import type { MapPoint } from '@six-cities/types/map-point';
import type { OfferLocation } from '@six-cities/types/offer-location';
import { MAP_LAYOUT_VARIANTS } from './constants/map-layout-variants';
import { useMap } from './hooks/use-map';
import { useMapMarkers } from './hooks/use-map-markers';
import type { MapLayoutVariant } from './types/map-layout-variant';
import type { MapLayoutVariantType } from './types/map-layout-variant-type';

type MapProps = {
  center: OfferLocation;
  points: readonly MapPoint[];
  activePointId: string | null;
  layoutVariant?: MapLayoutVariantType;
};

function Map({ center, points, activePointId, layoutVariant = 'mainPage' }: MapProps): ReactElement {
  const mapRef: RefObject<HTMLElement> = useRef<HTMLElement>(null);
  const map: LeafletMap | null = useMap(mapRef, center);
  const mapLayoutVariant: MapLayoutVariant = MAP_LAYOUT_VARIANTS[layoutVariant];

  useMapMarkers(map, points, activePointId);

  return (
    <section
      className={`map ${mapLayoutVariant.className}`}
      ref={mapRef}
    />
  );
}

const MemoizedMap = memo(Map);

export default MemoizedMap;
