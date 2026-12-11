import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoute } from '@six-cities/enums/app-route';
import { RequestStatus } from '@six-cities/enums/request-status';
import { makeOfferPreview } from '@six-cities/testing/mocks/offer-preview';
import { renderWithProviders } from '@six-cities/testing/utils/render-with-providers';
import type { OfferPreview } from '@six-cities/types/offer-preview';
import MainPage from './main-page';

vi.mock('@six-cities/components/map/map', () => ({ default: () => null }));

describe('MainPage', () => {
  function renderMainPage(status: RequestStatus, offers: OfferPreview[] = []): void {
    renderWithProviders(<MainPage />, { offers: { offers, status } });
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
});
