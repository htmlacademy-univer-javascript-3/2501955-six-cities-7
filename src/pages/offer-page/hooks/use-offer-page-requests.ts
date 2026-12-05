import { useEffect } from 'react';
import { useAppDispatch } from '../../../hooks/use-app-dispatch';
import { fetchCurrentOffer, fetchNearOffers, fetchReviews } from '../../../store/current-offer/api-actions';
import { dropCurrentOffer } from '../../../store/current-offer/current-offer';
import type { AppDispatch } from '../../../types/app-state';
import type { OfferQuery } from '../../../types/offer-query';

type PendingOfferPageRequest = {
  requestId: string;
  abort: () => void;
};

export function useOfferPageRequests(offerId: string | undefined): void {
  const dispatch: AppDispatch = useAppDispatch();

  useEffect(() => {
    if (!offerId) {
      return;
    }

    const offerRequest: PendingOfferPageRequest = dispatch(fetchCurrentOffer(offerId));
    const requestId: string = offerRequest.requestId;
    const query: OfferQuery = { offerId, requestId };
    const pendingRequests: PendingOfferPageRequest[] = [
      offerRequest,
      dispatch(fetchNearOffers(query)),
      dispatch(fetchReviews(query)),
    ];

    return () => {
      pendingRequests.forEach((request) => request.abort());
      dispatch(dropCurrentOffer(requestId));
    };
  }, [offerId, dispatch]);
}
