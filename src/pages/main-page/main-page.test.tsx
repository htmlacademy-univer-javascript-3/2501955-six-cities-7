import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { AppRoute } from '@six-cities/enums/app-route';
import { CityName } from '@six-cities/enums/city-name';
import { RequestStatus } from '@six-cities/enums/request-status';
import { makeOfferPreview } from '@six-cities/testing/mocks/make-offer-preview';
import { getOfferMapMarkers } from '@six-cities/testing/utils/get-offer-map-markers';
import { renderWithProviders } from '@six-cities/testing/utils/render-with-providers';
import type { OfferPreview } from '@six-cities/types/offer-preview';
import MainPage from './main-page';

describe('MainPage', () => {
  const parisOffer: OfferPreview = makeOfferPreview({ title: 'Riverside apartment in Paris' });
  const secondParisOffer: OfferPreview = makeOfferPreview({ id: 'paris-studio', title: 'Studio in Paris' });

  function renderMainPage(status: RequestStatus, offers: OfferPreview[] = []): void {
    renderWithProviders(<MainPage />, { offers: { offers, status } });
  }

  function getMarkerSources(): (string | null)[] {
    return getOfferMapMarkers().map((marker) => marker.getAttribute('src'));
  }

  describe('Loaded offers', () => {
    const offer: OfferPreview = makeOfferPreview();

    beforeEach(() => renderMainPage(RequestStatus.Succeeded, [offer]));

    it('should show the number of offers in the default city', () => {
      expect(screen.getByText('1 place to stay in Paris')).toBeVisible();
    });

    it('should link to the loaded offer', () => {
      expect(screen.getByRole('link', { name: offer.title })).toHaveAttribute('href', `${AppRoute.Offer}/${offer.id}`);
    });
  });

  describe('Offers loading states', () => {
    it('should display the loader while offers are being fetched', () => {
      renderMainPage(RequestStatus.Pending);

      expect(screen.getByRole('status')).toHaveTextContent('Loading offers...');
    });

    it('should show the empty state when no offers are returned', () => {
      renderMainPage(RequestStatus.Succeeded);

      expect(screen.getByText('No places to stay available')).toBeVisible();
    });

    it('should display an error when offers fail to load', () => {
      renderMainPage(RequestStatus.Failed);

      expect(screen.getByRole('alert')).toHaveTextContent('Could not load offers.');
    });
  });

  describe('City selection', () => {
    it('should update the list, count and map after selecting a different city', async () => {
      const cologneOffer: OfferPreview = makeOfferPreview({
        id: 'cologne-offer', title: 'Apartment in Cologne', city: { ...parisOffer.city, name: CityName.Cologne },
      });
      renderMainPage(RequestStatus.Succeeded, [parisOffer, cologneOffer, secondParisOffer]);
      expect(getMarkerSources()).toEqual(['img/pin.svg', 'img/pin.svg']);

      await userEvent.setup().click(screen.getByRole('link', { name: CityName.Cologne }));

      expect(screen.getByRole('link', { name: cologneOffer.title })).toBeVisible();
      expect(screen.queryByRole('link', { name: parisOffer.title })).not.toBeInTheDocument();
      expect(screen.getByText('1 place to stay in Cologne')).toBeVisible();
      expect(getMarkerSources()).toEqual(['img/pin.svg']);
    });
  });

  describe('Map highlighting', () => {
    it('should highlight only the hovered offer and restore its default marker on mouse leave', async () => {
      renderMainPage(RequestStatus.Succeeded, [parisOffer, secondParisOffer]);
      const user: ReturnType<typeof userEvent.setup> = userEvent.setup();
      const offerLink: HTMLElement = screen.getByRole('link', { name: parisOffer.title });

      await user.hover(offerLink);

      expect(getMarkerSources()).toEqual(['img/pin-active.svg', 'img/pin.svg']);

      await user.unhover(offerLink);

      expect(getMarkerSources()).toEqual(['img/pin.svg', 'img/pin.svg']);
    });
  });
});
