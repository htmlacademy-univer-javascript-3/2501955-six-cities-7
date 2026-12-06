import type { ReactElement } from 'react';
import type { OfferReview } from '../../../../../../types/offer-review';
import { OFFER_REVIEW_DATE_FORMATTER } from './constants/offer-review-date-formatter';
import OfferRatingStars from '../../../../../../components/offer-rating-stars/offer-rating-stars';

type OfferPageReviewProps = {
  review: OfferReview;
};

function OfferPageReview({ review }: OfferPageReviewProps): ReactElement {
  const formattedDate: string = OFFER_REVIEW_DATE_FORMATTER.format(
    new Date(review.date)
  );

  return (
    <li className="reviews__item">
      <div className="reviews__user user">
        <div className="reviews__avatar-wrapper user__avatar-wrapper">
          <img
            className="reviews__avatar user__avatar"
            src={review.user.avatarUrl}
            width="54"
            height="54"
            alt="Reviews avatar"
          />
        </div>
        <span className="reviews__user-name">{review.user.name}</span>
      </div>
      <div className="reviews__info">
        <div className="reviews__rating rating">
          <OfferRatingStars rating={review.rating} layoutVariant='reviews' />
        </div>
        <p className="reviews__text">{review.comment}</p>
        <time className="reviews__time" dateTime={review.date}>
          {formattedDate}
        </time>
      </div>
    </li>
  );
}

export default OfferPageReview;
