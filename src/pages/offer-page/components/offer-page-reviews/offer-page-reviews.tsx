import type { ReactElement } from 'react';
import { RequestStatus } from '../../../../enums/request-status';
import { useAppSelector } from '../../../../hooks/use-app-selector';
import { getCurrentOfferRequestId, getDisplayedReviews, getReviewsCount, getReviewsStatus } from '../../../../store/current-offer/selectors';
import { getIsAuthorized } from '../../../../store/user/selectors';
import type { OfferReview } from '../../../../types/offer-review';
import OfferPageReview from './components/offer-page-review/offer-page-review';
import OfferPageReviewForm from './components/offer-page-review-form/offer-page-review-form';

type OfferPageReviewsProps = {
  offerId: string;
};

function OfferPageReviews({ offerId }: OfferPageReviewsProps): ReactElement {
  const status: RequestStatus = useAppSelector(getReviewsStatus);
  const reviews: OfferReview[] = useAppSelector(getDisplayedReviews);
  const reviewsCount: number = useAppSelector(getReviewsCount);
  const isAuthorized: boolean = useAppSelector(getIsAuthorized);
  const requestId: string | undefined = useAppSelector(getCurrentOfferRequestId);

  return (
    <section className="offer__reviews reviews">
      <h2 className="reviews__title">
        Reviews
        {status === RequestStatus.Succeeded && (
          <>
            &nbsp;&middot;&nbsp;
            <span className="reviews__amount">{reviewsCount}</span>
          </>
        )}
      </h2>
      {status === RequestStatus.Failed && <p role="alert">Could not load reviews.</p>}
      <ul className="reviews__list">
        {reviews.map((review) => <OfferPageReview key={review.id} review={review} />)}
      </ul>
      {isAuthorized && requestId !== undefined && (
        <OfferPageReviewForm offerId={offerId} requestId={requestId} />
      )}
    </section>
  );
}

export default OfferPageReviews;
