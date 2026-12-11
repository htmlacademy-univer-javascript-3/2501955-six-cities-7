import { screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CityName } from '@six-cities/enums/city-name';
import { makeOfferPreview } from '@six-cities/testing/mocks/offer-preview';
import { renderWithProviders } from '@six-cities/testing/utils/render-with-providers';
import type { OfferPreview } from '@six-cities/types/offer-preview';
import MainPageOffersList from './main-page-offers-list';

describe('MainPageOffersList', () => {
  const first: OfferPreview = makeOfferPreview({ title: 'Riverside apartment', price: 180 });
  const second: OfferPreview = makeOfferPreview({ id: 'offer-2', title: 'Quiet studio', price: 90 });

  function renderOffers(offers: OfferPreview[]): void {
    renderWithProviders(<MainPageOffersList offers={offers} offersCityName={CityName.Paris} onOfferHover={vi.fn()} />);
  }

  it.each([
    ['1 place', [first]],
    ['2 places', [first, second]],
  ])('should announce %s in the selected city', (count, offers) => {
    renderOffers(offers);

    expect(screen.getByText(`${count} to stay in Paris`)).toBeVisible();
  });

  it('should list the offers in server order by default', () => {
    renderOffers([first, second]);

    expect(screen.getAllByRole('article').map((card) => within(card).getByRole('heading').textContent))
      .toEqual([first.title, second.title]);
  });
});
