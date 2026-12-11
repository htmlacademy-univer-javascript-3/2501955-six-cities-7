import { screen } from '@testing-library/react';

export function getOfferMapMarkers(): HTMLImageElement[] {
  const map: HTMLElement = screen.getByTestId('offers-map');

  return Array.from(map.querySelectorAll<HTMLImageElement>('.leaflet-marker-icon'));
}
