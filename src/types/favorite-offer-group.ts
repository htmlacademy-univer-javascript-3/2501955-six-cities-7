import type { CityName } from '@six-cities/enums/city-name';
import type { OfferPreview } from './offer-preview';

export type FavoriteOfferGroup = {
  cityName: CityName;
  offers: OfferPreview[];
};
