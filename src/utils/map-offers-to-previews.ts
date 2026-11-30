import type { Offer } from '../types/offer';
import type { OfferPreview } from '../types/offer-preview';

export const mapOffersToPreviews: (offers: Offer[]) => OfferPreview[] = (offers) => offers.map((offer) => ({
  id: offer.id,
  title: offer.title,
  housingType: offer.housingType,
  price: offer.price,
  city: offer.city,
  location: offer.location,
  isFavorite: offer.isFavorite,
  isPremium: offer.isPremium,
  rating: offer.rating,
  previewImage: offer.images[0],
}));
