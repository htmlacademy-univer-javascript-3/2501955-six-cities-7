import type { OfferQuery } from './offer-query';
import type { OfferReview } from './offer-review';

export type PostReviewQuery = OfferQuery & Pick<OfferReview, 'comment' | 'rating'>;
