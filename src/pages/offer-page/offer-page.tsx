import type { ReactElement } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams } from 'react-router-dom';
import { RequestStatus } from '@six-cities/enums/request-status';
import { useAppSelector } from '@six-cities/hooks/use-app-selector';
import { getCurrentOffer, getCurrentOfferId, getCurrentOfferStatus } from '@six-cities/store/current-offer/selectors';
import type { Offer } from '@six-cities/types/offer';
import { useOfferPageRequests } from './hooks/use-offer-page-requests';
import Loader from '@six-cities/components/loader/loader';
import OfferPageDetails from './components/offer-page-details/offer-page-details';
import OfferPageMap from './components/offer-page-map/offer-page-map';
import OfferPageNearOffers from './components/offer-page-near-offers/offer-page-near-offers';
import OfferPageReviews from './components/offer-page-reviews/offer-page-reviews';

function OfferPage(): ReactElement {
  const { id } = useParams();
  const offerId: string | undefined = useAppSelector(getCurrentOfferId);
  const status: RequestStatus = useAppSelector(getCurrentOfferStatus);
  const offer: Offer | null = useAppSelector(getCurrentOffer);
  const isLoading: boolean = offerId !== id || status === RequestStatus.Pending || status === RequestStatus.Idle;

  useOfferPageRequests(id);

  return (
    <main className="page__main page__main--offer">
      {isLoading && <div className="container"><Loader label="Loading offer..." /></div>}
      {!isLoading && !offer && (
        <div className="container">
          <p role="alert">Could not load this offer. Please try again later.</p>
        </div>
      )}
      {!isLoading && offer && (
        <>
          <Helmet>
            <title>6 cities | {offer.title}</title>
          </Helmet>
          <section className="offer">
            <OfferPageDetails offer={offer}>
              <OfferPageReviews offerId={offer.id} />
            </OfferPageDetails>
            <OfferPageMap offer={offer} />
          </section>
          <OfferPageNearOffers />
        </>
      )}
    </main>
  );
}

export default OfferPage;
