import type { ReactElement } from 'react';
import { OFFER_RATING_STARS_LAYOUT_VARIANTS } from './constants/offer-rating-stars-layout-variants';
import type { OfferRatingStarsLayoutVariantType } from './types/offer-rating-stars-layout-variant-type';
import type { OfferRatingStarsLayoutVariant } from './types/offer-rating-stars-layout-variant';

type OfferRatingStarsProps = {
  rating: number;
  layoutVariant?: OfferRatingStarsLayoutVariantType;
};

const PERCENT_PER_STAR: number = 20;

function OfferRatingStars({
  rating,
  layoutVariant = 'card',
}: OfferRatingStarsProps): ReactElement {
  const starsLayoutVariant: OfferRatingStarsLayoutVariant = OFFER_RATING_STARS_LAYOUT_VARIANTS[layoutVariant];

  return (
    <div className={`rating__stars ${starsLayoutVariant.className}`}>
      <span data-testid="rating-fill" style={{ width: `${Math.round(rating) * PERCENT_PER_STAR}%` }} />
      <span className="visually-hidden">Rating</span>
    </div>
  );
}

export default OfferRatingStars;
