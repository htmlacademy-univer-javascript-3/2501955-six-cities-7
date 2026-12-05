import type { OffersRequest } from './offers-request';

export type FavoritesRequest = OffersRequest & {
  requestId: string | null;
  changeRequestIds: Partial<Record<string, string>>;
};
