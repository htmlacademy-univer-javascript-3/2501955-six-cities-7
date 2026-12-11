import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { AppRoute } from '@six-cities/enums/app-route';
import { makeOfferPreview } from '@six-cities/testing/mocks/offer-preview';
import { renderWithProviders } from '@six-cities/testing/utils/render-with-providers';
import type { OfferPreview } from '@six-cities/types/offer-preview';
import OfferCard from './offer-card';

describe('OfferCard', () => {
  const offer: OfferPreview = makeOfferPreview({ isPremium: true });
  const offerRoute: string = `${AppRoute.Offer}/${offer.id}`;

  describe('Offer details', () => {
    beforeEach(() => {
      renderWithProviders(<OfferCard offer={offer} />);
    });

    it.each([
      ['the title', offer.title],
      ['the image', 'Place image']
    ])('should link %s to the offer page', (_field, label) => {
      expect(screen.getByRole('link', { name: label })).toHaveAttribute('href', offerRoute);
    });

    it('should display the preview image', () => {
      expect(screen.getByRole('img', { name: 'Place image' })).toHaveAttribute('src', offer.previewImage);
    });

    it('should display the price', () => {
      expect(screen.getByText(`€${offer.price}`)).toBeVisible();
    });

    it('should display the property type', () => {
      expect(screen.getByText('Apartment')).toBeVisible();
    });
  });

  describe('Premium label', () => {
    it('should show the label for a premium offer', () => {
      renderWithProviders(<OfferCard offer={offer} />);

      expect(screen.getByText('Premium')).toBeVisible();
    });

    it('should not show the label for a regular offer', () => {
      renderWithProviders(<OfferCard offer={{ ...offer, isPremium: false }} />);

      expect(screen.queryByText('Premium')).not.toBeInTheDocument();
    });
  });
});
