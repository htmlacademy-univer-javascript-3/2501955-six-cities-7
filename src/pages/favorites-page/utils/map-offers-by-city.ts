import type { CityName } from '../../../enums/city-name';
import type { OfferPreview } from '../../../types/offer-preview';
import type { OffersByCity } from '../types/offers-by-city';

export const mapOffersByCity = (offers: OfferPreview[]): OffersByCity => offers.reduce<OffersByCity>(
  (result, offer) => {
    const cityName: CityName = offer.city.name;
    (result[cityName] ??= []).push(offer);

    return result;
  },
  {}
);
