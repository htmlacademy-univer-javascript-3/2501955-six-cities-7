import { render, screen } from '@testing-library/react';
import { StrictMode } from 'react';
import { describe, expect, it } from 'vitest';
import { getOfferMapMarkers } from '@six-cities/testing/utils/get-offer-map-markers';
import type { MapPoint } from '@six-cities/types/map-point';
import Map from './map';

describe('Map', () => {
  const point: MapPoint = { id: 'offer', latitude: 48.85, longitude: 2.35, zoom: 12 };

  it('should render a Leaflet map in the main-page map container', () => {
    render(<Map center={point} points={[point]} activePointId={null} />);

    expect(screen.getByTestId('offers-map')).toHaveClass('cities__map', 'leaflet-container');
  });

  it('should render all supplied points as markers', () => {
    render(<Map center={point} points={[point]} activePointId={null} />);

    expect(getOfferMapMarkers()).toHaveLength(1);
  });

  it('should render markers after StrictMode recreates the map effects', () => {
    render(
      <StrictMode><Map center={point} points={[point]} activePointId={point.id} /></StrictMode>,
    );

    expect(getOfferMapMarkers()[0]).toHaveAttribute('src', 'img/pin-active.svg');
  });
});
