import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { CityName } from '@six-cities/enums/city-name';
import { makeOfferPreview } from '@six-cities/testing/mocks/make-offer-preview';
import { renderWithProviders } from '@six-cities/testing/utils/render-with-providers';
import type { OfferPreview } from '@six-cities/types/offer-preview';
import MainPageOffersList from './main-page-offers-list';
import { OffersListSortState } from './enums/offers-list-sort-state';

describe('MainPageOffersList', () => {
  const first: OfferPreview = makeOfferPreview({ title: 'Riverside apartment', price: 180, rating: 3 });
  const second: OfferPreview = makeOfferPreview({ id: 'offer-2', title: 'Quiet studio', price: 90, rating: 5 });
  const third: OfferPreview = makeOfferPreview({ id: 'offer-3', title: 'City center loft', price: 220, rating: 4 });

  function renderOffers(offers: OfferPreview[], onOfferHover: (offerId: string | null) => void = vi.fn()): void {
    renderWithProviders(<MainPageOffersList offers={offers} offersCityName={CityName.Paris} onOfferHover={onOfferHover} />);
  }

  function getOfferTitles(): (string | null)[] {
    return screen.getAllByRole('article').map((card) => within(card).getByRole('heading').textContent);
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

    expect(getOfferTitles()).toEqual([first.title, second.title]);
  });

  it.each([
    [OffersListSortState.PriceLowToHigh, [second.title, first.title, third.title]],
    [OffersListSortState.PriceHighToLow, [third.title, first.title, second.title]],
    [OffersListSortState.TopRatedFirst, [second.title, third.title, first.title]],
  ])('should reorder the cards after selecting %s', async (sortState, expected) => {
    renderOffers([first, second, third]);
    const user: ReturnType<typeof userEvent.setup> = userEvent.setup();

    await user.click(screen.getByTestId('sorting-trigger'));
    await user.click(within(screen.getByRole('list')).getByText(sortState));

    expect(getOfferTitles()).toEqual(expected);
  });

  it('should report the offer ID when hovering over its card', async () => {
    const onOfferHover: ReturnType<typeof vi.fn<[string | null], void>> = vi.fn();
    renderOffers([first], onOfferHover);

    await userEvent.setup().hover(screen.getByRole('article'));

    expect(onOfferHover).toHaveBeenCalledWith(first.id);
  });

  it('should clear the hovered offer when leaving its card', async () => {
    const onOfferHover: ReturnType<typeof vi.fn<[string | null], void>> = vi.fn();
    renderOffers([first], onOfferHover);
    const user: ReturnType<typeof userEvent.setup> = userEvent.setup();
    const card: HTMLElement = screen.getByRole('article');
    await user.hover(card);

    await user.unhover(card);

    expect(onOfferHover).toHaveBeenLastCalledWith(null);
  });
});
