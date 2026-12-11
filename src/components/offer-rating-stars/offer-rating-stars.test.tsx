import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import OfferRatingStars from './offer-rating-stars';

describe('OfferRatingStars', () => {
  it.each([
    [0, '0%'],
    [3.4, '60%'],
    [3.5, '80%'],
    [5, '100%']
  ])(
    'should display rating %s with %s fill',
    (rating, width) => {
      render(<OfferRatingStars rating={rating} />);

      expect(screen.getByText('Rating').previousElementSibling).toHaveStyle({ width });
    },
  );
});
