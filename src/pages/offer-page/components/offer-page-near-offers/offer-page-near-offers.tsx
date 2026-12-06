import type { ReactElement } from 'react';
import { RequestStatus } from '@six-cities/enums/request-status';
import { useAppSelector } from '@six-cities/hooks/use-app-selector';
import { getDisplayedNearOffers, getNearOffersStatus } from '@six-cities/store/current-offer/selectors';
import type { OfferPreview } from '@six-cities/types/offer-preview';
import OfferCard from '@six-cities/components/offer-card/offer-card';

function OfferPageNearOffers(): ReactElement {
  const nearOffers: OfferPreview[] = useAppSelector(getDisplayedNearOffers);
  const status: RequestStatus = useAppSelector(getNearOffersStatus);

  return (
    <div className="container">
      <section className="near-places places">
        <h2 className="near-places__title">
          Other places in the neighbourhood
        </h2>
        {status === RequestStatus.Failed && (
          <p role="alert">Could not load nearby offers.</p>
        )}
        <div className="near-places__list places__list">
          {nearOffers.map((nearOffer) => (
            <OfferCard key={nearOffer.id} offer={nearOffer} layoutVariant="near-places" />
          ))}
        </div>
      </section>
    </div>
  );
}

export default OfferPageNearOffers;
