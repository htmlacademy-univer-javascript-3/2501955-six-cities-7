import { useEffect } from 'react';
import { useAppDispatch } from '../../../hooks/use-app-dispatch';
import { dropCurrentOffer } from '../../../store/actions';
import { fetchCurrentOffer, fetchNearOffers, fetchReviews } from '../../../store/api-actions';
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
    const offerRequestId: string = offerRequest.requestId;
    const query: OfferQuery = { offerId, offerRequestId };
    const pendingRequests: PendingOfferPageRequest[] = [
      offerRequest,
      dispatch(fetchNearOffers(query)),
      dispatch(fetchReviews(query)),
    ];

    return () => {
      pendingRequests.forEach((request) => request.abort());
      dispatch(dropCurrentOffer(offerRequestId));
    };
  }, [offerId, dispatch]);
}
