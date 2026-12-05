import type { OfferPreview } from '../../../../../types/offer-preview';
import { OffersListSortState } from '../enums/offers-list-sort-state';

export const OFFER_COMPARATORS = {
  [OffersListSortState.PriceLowToHigh]: (first: OfferPreview, second: OfferPreview): number => first.price - second.price,
  [OffersListSortState.PriceHighToLow]: (first: OfferPreview, second: OfferPreview): number => second.price - first.price,
  [OffersListSortState.TopRatedFirst]: (first: OfferPreview, second: OfferPreview): number => second.rating - first.rating,
};
