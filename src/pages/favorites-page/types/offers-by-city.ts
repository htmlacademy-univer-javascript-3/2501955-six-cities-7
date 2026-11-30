import type { CityName } from '../../../enums/city-name';
import type { OfferPreview } from '../../../types/offer-preview';

export type OffersByCity = Partial<Record<CityName, OfferPreview[]>>;
