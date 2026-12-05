import classNames from 'classnames';
import type { ReactElement } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams } from 'react-router-dom';
import { RequestStatus } from '../../enums/request-status';
import { useAppSelector } from '../../hooks/use-app-selector';
import { getCurrentOfferProcess, getDisplayedNearOffers, getDisplayedReviews } from '../../store/current-offer/selectors';
import { getIsAuthorized } from '../../store/user/selectors';
import type { CurrentOfferProcess } from '../../types/current-offer-process';
import type { OfferPreview } from '../../types/offer-preview';
import type { OfferReview } from '../../types/offer-review';
import { addPluralEnding } from '../../utils/add-plural-ending';
import { capitalize } from '../../utils/capitalize';
import { useOfferPageRequests } from './hooks/use-offer-page-requests';
import Loader from '../../components/loader/loader';
import Map from '../../components/map/map';
import OfferBookmarksButton from '../../components/offer-bookmarks-button/offer-bookmarks-button';
import OfferCard from '../../components/offer-card/offer-card';
import OfferRatingStars from '../../components/offer-rating-stars/offer-rating-stars';
import OfferPageReview from './components/offer-page-review/offer-page-review';
import OfferPageReviewForm from './components/offer-page-review-form/offer-page-review-form';

function OfferPage(): ReactElement {
  const { id } = useParams();
  const isAuthorized: boolean = useAppSelector(getIsAuthorized);
  const offerProcess: CurrentOfferProcess | null = useAppSelector(getCurrentOfferProcess);
  const displayedNearOffers: OfferPreview[] = useAppSelector(getDisplayedNearOffers);
  const displayedReviews: OfferReview[] = useAppSelector(getDisplayedReviews);

  useOfferPageRequests(id);

  const isLoading: boolean = !offerProcess || offerProcess.offerId !== id || offerProcess.status === RequestStatus.Pending;
  let content: ReactElement;

  if (isLoading || !offerProcess?.offer) {
    content = (
      <div className="container">
        {isLoading ? (
          <Loader label="Loading offer..." />
        ) : (
          <p role="alert">Could not load this offer. Please try again later.</p>
        )}
      </div>
    );
  } else {
    const { offer, requestId, nearOffersStatus, reviews, reviewsStatus }: CurrentOfferProcess = offerProcess;

    content = (
      <>
        <Helmet>
          <title>6 cities | {offer.title}</title>
        </Helmet>
        <section className="offer">
          <div className="offer__gallery-container container">
            <div className="offer__gallery">
              {offer.images.map((image) => (
                <div className="offer__image-wrapper" key={image}>
                  <img
                    className="offer__image"
                    src={image}
                    alt="Photo studio"
                  />
                </div>
              ))}
            </div>
          </div>
          <div className="offer__container container">
            <div className="offer__wrapper">
              {offer.isPremium && (
                <div className="offer__mark">
                  <span>Premium</span>
                </div>
              )}
              <div className="offer__name-wrapper">
                <h1 className="offer__name">{offer.title}</h1>
                <OfferBookmarksButton
                  isActive={offer.isFavorite}
                  isFullSize
                />
              </div>
              <div className="offer__rating rating">
                <OfferRatingStars rating={offer.rating} layoutVariant='offer' />
                <span className="offer__rating-value rating__value">
                  {offer.rating}
                </span>
              </div>
              <ul className="offer__features">
                <li className="offer__feature offer__feature--entire">
                  {capitalize(offer.type)}
                </li>
                <li className="offer__feature offer__feature--bedrooms">
                  {`${offer.bedrooms} Bedroom${addPluralEnding(offer.bedrooms)}`}
                </li>
                <li className="offer__feature offer__feature--adults">
                  {`Max ${offer.maxAdults} adult${addPluralEnding(offer.maxAdults)}`}
                </li>
              </ul>
              <div className="offer__price">
                <b className="offer__price-value">&euro;{offer.price}</b>
                <span className="offer__price-text">&nbsp;night</span>
              </div>
              <div className="offer__inside">
                <h2 className="offer__inside-title">What&apos;s inside</h2>
                <ul className="offer__inside-list">
                  {offer.goods.map((item) => (
                    <li className="offer__inside-item" key={item}>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="offer__host">
                <h2 className="offer__host-title">Meet the host</h2>
                <div className="offer__host-user user">
                  <div
                    className={classNames('offer__avatar-wrapper', 'user__avatar-wrapper', {
                      'offer__avatar-wrapper--pro': offer.host.isPro
                    })}
                  >
                    <img
                      className="offer__avatar user__avatar"
                      src={offer.host.avatarUrl}
                      width="74"
                      height="74"
                      alt="Host avatar"
                    />
                  </div>
                  <span className="offer__user-name">{offer.host.name}</span>
                  {offer.host.isPro && (
                    <span className="offer__user-status">Pro</span>
                  )}
                </div>
                <div className="offer__description">
                  <p className="offer__text">{offer.description}</p>
                </div>
              </div>
              <section className="offer__reviews reviews">
                <h2 className="reviews__title">
                  Reviews
                  {reviewsStatus === RequestStatus.Succeeded && (
                    <>
                      &nbsp;&middot;&nbsp;
                      <span className="reviews__amount">{reviews.length}</span>
                    </>
                  )}
                </h2>
                {reviewsStatus === RequestStatus.Failed && (
                  <p role="alert">Could not load reviews.</p>
                )}
                <ul className="reviews__list">
                  {displayedReviews.map((review) => (
                    <OfferPageReview key={review.id} review={review} />
                  ))}
                </ul>
                {isAuthorized && (
                  <OfferPageReviewForm offerId={offer.id} requestId={requestId} />
                )}
              </section>
            </div>
          </div>
          <Map
            center={offer.city.location}
            points={[
              { id: offer.id, ...offer.location },
              ...displayedNearOffers.map((nearOffer) => ({ id: nearOffer.id, ...nearOffer.location })),
            ]}
            activePointId={offer.id}
            layoutVariant='offerPage'
          />
        </section>
        <div className="container">
          <section className="near-places places">
            <h2 className="near-places__title">
              Other places in the neighbourhood
            </h2>
            {nearOffersStatus === RequestStatus.Failed && (
              <p role="alert">Could not load nearby offers.</p>
            )}
            <div className="near-places__list places__list">
              {displayedNearOffers.map((nearOffer) => (
                <OfferCard
                  key={nearOffer.id}
                  offer={nearOffer}
                  layoutVariant='near-places'
                />
              ))}
            </div>
          </section>
        </div>
      </>
    );
  }

  return (
    <main className="page__main page__main--offer">
      {content}
    </main>
  );
}

export default OfferPage;
