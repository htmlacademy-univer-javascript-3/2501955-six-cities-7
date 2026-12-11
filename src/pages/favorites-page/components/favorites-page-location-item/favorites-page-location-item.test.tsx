import { screen, within, type BoundFunctions, type queries } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { AppRoute } from '@six-cities/enums/app-route';
import { CityName } from '@six-cities/enums/city-name';
import { makeOfferPreview } from '@six-cities/testing/mocks/make-offer-preview';
import { renderWithProviders } from '@six-cities/testing/utils/render-with-providers';
import type { OfferPreview } from '@six-cities/types/offer-preview';
import FavoritesPageLocationItem from './favorites-page-location-item';

describe('FavoritesPageLocationItem', () => {
  const offers: OfferPreview[] = [makeOfferPreview(), makeOfferPreview({ id: 'offer-2', title: 'Quiet studio' })];
  let group: BoundFunctions<typeof queries>;
  let context: ReturnType<typeof renderWithProviders>;

  beforeEach(() => {
    context = renderWithProviders(<ul><FavoritesPageLocationItem cityName={CityName.Paris} offers={offers} /></ul>, {
      app: { currentCity: CityName.Cologne },
    });
    group = within(screen.getByRole('listitem'));
  });

  it('should link back to the main page from the city name', () => {
    expect(group.getByRole('link', { name: 'Paris' })).toHaveAttribute('href', AppRoute.Root);
  });

  it('should render a card for each saved offer in the city', () => {
    expect(group.getAllByRole('article')).toHaveLength(2);
  });

  it('should link from an offer title to its details', () => {
    expect(group.getByRole('link', { name: offers[1].title })).toHaveAttribute('href', `${AppRoute.Offer}/offer-2`);
  });

  it('should set the selected city in store when its link is clicked', async () => {
    await userEvent.setup().click(group.getByRole('link', { name: CityName.Paris }));

    expect(context.store.getState().app.currentCity).toBe(CityName.Paris);
  });
});
