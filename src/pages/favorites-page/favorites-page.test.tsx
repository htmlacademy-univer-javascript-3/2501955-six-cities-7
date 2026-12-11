import { screen, within, type BoundFunctions, type queries } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CityName } from '@six-cities/enums/city-name';
import { RequestStatus } from '@six-cities/enums/request-status';
import { favorites } from '@six-cities/store/favorites/favorites';
import { makeOfferPreview } from '@six-cities/testing/mocks/make-offer-preview';
import { renderWithProviders } from '@six-cities/testing/utils/render-with-providers';
import { AUTHORIZED_USER } from '@six-cities/testing/mocks/user-state';
import type { OfferPreview } from '@six-cities/types/offer-preview';
import FavoritesPage from './favorites-page';

describe('FavoritesPage', () => {
  function renderFavorites(status: RequestStatus, offers: OfferPreview[] = []): void {
    renderWithProviders(<FavoritesPage />, {
      user: AUTHORIZED_USER,
      favorites: { ...favorites.getInitialState(), status, offers },
    });
  }

  it.each([RequestStatus.Idle, RequestStatus.Pending])('should show a loader for the %s state', (status) => {
    renderFavorites(status);

    expect(screen.getByRole('status')).toHaveTextContent('Loading favorites...');
  });

  it('should show the empty state after loading an empty list', () => {
    renderFavorites(RequestStatus.Succeeded);

    expect(screen.getByText('Nothing yet saved.')).toBeVisible();
  });

  it('should show an error when the list cannot be loaded', () => {
    renderFavorites(RequestStatus.Failed);

    expect(screen.getByRole('alert')).toHaveTextContent('Could not load favorites.');
  });

  it('should group saved offers by city even when they arrive in mixed order', () => {
    const parisOffer: OfferPreview = makeOfferPreview({ title: 'Riverside apartment' });
    const cologneOffer: OfferPreview = makeOfferPreview({
      id: 'cologne-offer', title: 'Central apartment', city: { ...parisOffer.city, name: CityName.Cologne },
    });
    const secondParisOffer: OfferPreview = makeOfferPreview({ id: 'paris-studio', title: 'Quiet studio' });

    renderFavorites(RequestStatus.Succeeded, [parisOffer, cologneOffer, secondParisOffer]);

    const groups: HTMLElement[] = screen.getAllByRole('listitem');
    expect(groups).toHaveLength(2);
    const parisGroup: BoundFunctions<typeof queries> = within(groups[0]);
    const cologneGroup: BoundFunctions<typeof queries> = within(groups[1]);
    expect(parisGroup.getByRole('link', { name: CityName.Paris })).toBeVisible();
    expect(parisGroup.getByRole('link', { name: parisOffer.title })).toBeVisible();
    expect(parisGroup.getByRole('link', { name: secondParisOffer.title })).toBeVisible();
    expect(cologneGroup.getByRole('link', { name: CityName.Cologne })).toBeVisible();
    expect(cologneGroup.getByRole('link', { name: cologneOffer.title })).toBeVisible();
  });
});
