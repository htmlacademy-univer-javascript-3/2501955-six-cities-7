import type { CityName } from '../enums/city-name';
import type { OfferPreview } from './offer-preview';

export type FavoriteOfferGroup = {
  cityName: CityName;
  offers: OfferPreview[];
};
