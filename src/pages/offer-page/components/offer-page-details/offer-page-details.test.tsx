import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { makeOffer } from '@six-cities/testing/mocks/make-offer';
import { renderWithProviders } from '@six-cities/testing/utils/render-with-providers';
import type { Offer } from '@six-cities/types/offer';
import OfferPageDetails from './offer-page-details';

describe('OfferPageDetails', () => {
  describe('Offer information', () => {
    const offer: Offer = makeOffer({ isPremium: true, bedrooms: 1 });
    const reviewsContent: string = 'Reviews content';

    beforeEach(() => {
      renderWithProviders(<OfferPageDetails offer={offer}><p>{reviewsContent}</p></OfferPageDetails>);
    });

    it('should show the offer title as a heading', () => {
      expect(screen.getByRole('heading', { name: offer.title })).toBeVisible();
    });

    it.each([
      ['premium label', 'Premium'],
      ['bedroom count', '1 Bedroom'],
      ['guest limit', 'Max 4 adults'],
      ['price', `€${offer.price}`],
      ['description', offer.description],
    ])('should show the %s', (_field, text) => {
      expect(screen.getByText(text)).toBeVisible();
    });

    it.each(offer.goods)('should list %s as an amenity', (amenity) => {
      expect(screen.getByText(amenity)).toBeVisible();
    });

    it('should display the host name', () => {
      expect(screen.getByText(offer.host.name)).toBeVisible();
    });

    it('should display the host avatar', () => {
      expect(screen.getByRole('img', { name: 'Host avatar' })).toHaveAttribute('src', offer.host.avatarUrl);
    });

    it('should display the Pro badge for a pro host', () => {
      expect(screen.getByText('Pro')).toBeVisible();
    });

    it('should render the supplied children', () => {
      expect(screen.getByText(reviewsContent)).toBeVisible();
    });
  });

  describe('Gallery', () => {
    it('should display the first six photos in their original order', () => {
      const images: string[] = Array.from({ length: 8 }, (_image, index) => `/img/photo-${index}.jpg`);
      const offer: Offer = makeOffer({ images });
      renderWithProviders(<OfferPageDetails offer={offer} />);

      const photoSources: (string | null)[] = screen.getAllByRole('img', { name: 'Photo studio' })
        .map((photo) => photo.getAttribute('src'));
      expect(photoSources).toEqual(images.slice(0, 6));
    });
  });
});
