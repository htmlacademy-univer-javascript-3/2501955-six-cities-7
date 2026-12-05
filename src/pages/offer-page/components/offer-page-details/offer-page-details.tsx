import classNames from 'classnames';
import type { PropsWithChildren, ReactElement } from 'react';
import type { Offer } from '../../../../types/offer';
import { addPluralEnding } from '../../../../utils/add-plural-ending';
import { capitalize } from '../../../../utils/capitalize';
import OfferBookmarksButton from '../../../../components/offer-bookmarks-button/offer-bookmarks-button';
import OfferRatingStars from '../../../../components/offer-rating-stars/offer-rating-stars';

type OfferPageDetailsProps = PropsWithChildren<{
  offer: Offer;
}>;

const OFFER_IMAGES_LIMIT: number = 6;

function OfferPageDetails({ offer, children }: OfferPageDetailsProps): ReactElement {
  return (
    <>
      <div className="offer__gallery-container container">
        <div className="offer__gallery">
          {offer.images.slice(0, OFFER_IMAGES_LIMIT).map((image) => (
            <div className="offer__image-wrapper" key={image}>
              <img className="offer__image" src={image} alt="Photo studio" />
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
            <OfferBookmarksButton isActive={offer.isFavorite} isFullSize />
          </div>
          <div className="offer__rating rating">
            <OfferRatingStars rating={offer.rating} layoutVariant="offer" />
            <span className="offer__rating-value rating__value">{offer.rating}</span>
          </div>
          <ul className="offer__features">
            <li className="offer__feature offer__feature--entire">{capitalize(offer.type)}</li>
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
              {offer.goods.map((item) => <li className="offer__inside-item" key={item}>{item}</li>)}
            </ul>
          </div>
          <div className="offer__host">
            <h2 className="offer__host-title">Meet the host</h2>
            <div className="offer__host-user user">
              <div
                className={classNames('offer__avatar-wrapper', 'user__avatar-wrapper', {
                  'offer__avatar-wrapper--pro': offer.host.isPro,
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
              {offer.host.isPro && <span className="offer__user-status">Pro</span>}
            </div>
            <div className="offer__description">
              <p className="offer__text">{offer.description}</p>
            </div>
          </div>
          {children}
        </div>
      </div>
    </>
  );
}

export default OfferPageDetails;
