import classNames from 'classnames';
import { type ReactElement, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams } from 'react-router-dom';
import { useAppDispatch } from '../../hooks/use-app-dispatch';
import { useAppSelector } from '../../hooks/use-app-selector';
import { dropCurrentOffer, fetchCurrentOffer, fetchNearOffers, fetchReviews } from '../../store/actions';
import { getIsAuthorized } from '../../store/selectors';
import type { Offer } from '../../types/offer';
import type { OfferPreview } from '../../types/offer-preview';
import type { OfferReview } from '../../types/offer-review';
import { addPluralEnding } from '../../utils/add-plural-ending';
import { capitalize } from '../../utils/capitalize';
import Map from '../../components/map/map';
import OfferBookmarksButton from '../../components/offer-bookmarks-button/offer-bookmarks-button';
import OfferRatingStars from '../../components/offer-rating-stars/offer-rating-stars';
import OfferCard from '../../components/offer-card/offer-card';
import OfferPageReviewForm from './components/offer-page-review-form/offer-page-review-form';
import OfferPageReview from './components/offer-page-review/offer-page-review';

function OfferPage(): ReactElement {
  const { id } = useParams();
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!id) {
      return;
    }

    dispatch(fetchCurrentOffer(id));
    dispatch(fetchNearOffers(id));
    dispatch(fetchReviews(id));

    return () => {
      dispatch(dropCurrentOffer());
    };
  }, [id, dispatch]);

  const isAuthorized: boolean = useAppSelector(getIsAuthorized);
  const offer: Offer | null = useAppSelector((state) => state.currentOffer);
  const nearOffers: OfferPreview[] = useAppSelector((state) => state.nearOffers);
  const reviews: OfferReview[] = useAppSelector((state) => state.reviews);
  if (!offer) {
    // верну обработку 404 позже, как добавлю запросы на сервер
    return (
      <div>Loading...</div>
    );
  }

  return (
    <>
      <Helmet>
        <title>6 cities | {offer.title}</title>
      </Helmet>

      <main className="page__main page__main--offer">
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
                  {capitalize(offer.housingType)}
                </li>
                <li className="offer__feature offer__feature--bedrooms">
                  {`${offer.bedroomsCount} Bedroom${addPluralEnding(offer.bedroomsCount)}`}
                </li>
                <li className="offer__feature offer__feature--adults">
                  {`Max ${offer.guestsMaxCount} adult${addPluralEnding(offer.guestsMaxCount)}`}
                </li>
              </ul>
              <div className="offer__price">
                <b className="offer__price-value">&euro;{offer.price}</b>
                <span className="offer__price-text">&nbsp;night</span>
              </div>
              <div className="offer__inside">
                <h2 className="offer__inside-title">What&apos;s inside</h2>
                <ul className="offer__inside-list">
                  {offer.amenities.map((amenity) => (
                    <li className="offer__inside-item" key={amenity}>
                      {amenity}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="offer__host">
                <h2 className="offer__host-title">Meet the host</h2>
                <div className="offer__host-user user">
                  <div
                    className={classNames('offer__avatar-wrapper', 'user__avatar-wrapper', {
                      'offer__avatar-wrapper--pro': offer.author.isPro
                    })}
                  >
                    <img
                      className="offer__avatar user__avatar"
                      src={offer.author.avatar}
                      width="74"
                      height="74"
                      alt="Host avatar"
                    />
                  </div>
                  <span className="offer__user-name">{offer.author.name}</span>
                  {offer.author.isPro && (
                    <span className="offer__user-status">Pro</span>
                  )}
                </div>
                <div className="offer__description">
                  <p className="offer__text">{offer.description}</p>
                </div>
              </div>
              <section className="offer__reviews reviews">
                <h2 className="reviews__title">
                  Reviews &middot;&nbsp;
                  <span className="reviews__amount">{reviews.length}</span>
                </h2>
                <ul className="reviews__list">
                  {reviews.map((review) => (
                    <OfferPageReview key={review.id} review={review} />
                  ))}
                </ul>
                {isAuthorized && <OfferPageReviewForm />}
              </section>
            </div>
          </div>
          <Map
            center={offer.city.location}
            points={[
              {
                id: offer.id,
                ...offer.location
              },
              ...nearOffers.map((nearOffer) => ({
                id: nearOffer.id,
                ...nearOffer.location
              }))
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
            <div className="near-places__list places__list">
              {nearOffers.map((nearOffer) => (
                <OfferCard
                  key={nearOffer.id}
                  offer={nearOffer}
                  layoutVariant='near-places'
                />
              ))}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}

export default OfferPage;
