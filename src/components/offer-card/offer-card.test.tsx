import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoute } from '@six-cities/enums/app-route';
import { makeOfferPreview } from '@six-cities/testing/mocks/make-offer-preview';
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

  describe('Pointer events', () => {
    it('should call onMouseEnter when the pointer enters the card', async () => {
      const onMouseEnter: ReturnType<typeof vi.fn<[], void>> = vi.fn();
      renderWithProviders(<OfferCard offer={offer} onMouseEnter={onMouseEnter} />);

      await userEvent.setup().hover(screen.getByRole('article'));

      expect(onMouseEnter).toHaveBeenCalledTimes(1);
    });

    it('should call onMouseLeave when the pointer leaves the card', async () => {
      const onMouseLeave: ReturnType<typeof vi.fn<[], void>> = vi.fn();
      renderWithProviders(<OfferCard offer={offer} onMouseLeave={onMouseLeave} />);
      const user: ReturnType<typeof userEvent.setup> = userEvent.setup();
      const card: HTMLElement = screen.getByRole('article');

      await user.hover(card);
      await user.unhover(card);

      expect(onMouseLeave).toHaveBeenCalledTimes(1);
    });
  });
});
