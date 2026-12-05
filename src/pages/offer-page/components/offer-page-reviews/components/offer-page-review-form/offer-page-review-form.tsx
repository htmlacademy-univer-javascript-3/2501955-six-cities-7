import { Fragment, type ReactElement } from 'react';
import type { OfferQuery } from '../../../../../../types/offer-query';
import { OFFER_REVIEW_MAX_COMMENT_LENGTH, OFFER_REVIEW_MIN_COMMENT_LENGTH } from './constants/offer-review-comment-length';
import { OFFER_REVIEW_FORM_CONTROL_MODELS } from './constants/offer-review-form-control-models';
import { useOfferReviewForm } from './hooks/use-offer-review-form';

type OfferPageReviewFormProps = OfferQuery;

function OfferPageReviewForm(props: OfferPageReviewFormProps): ReactElement {
  const {
    rating,
    comment,
    canSubmit,
    isSubmitting,
    submitError,
    handleRatingChange,
    handleCommentChange,
    handleSubmit,
  } = useOfferReviewForm(props);

  return (
    <form className="reviews__form form" onSubmit={handleSubmit}>
      <label className="reviews__label form__label" htmlFor="review">
        Your review
      </label>
      <div className="reviews__rating-form form__rating">
        {OFFER_REVIEW_FORM_CONTROL_MODELS.map(({ title, value }) => {
          const inputId: string = `${value}-stars`;

          return (
            <Fragment key={value}>
              <input
                className="form__rating-input visually-hidden"
                name="rating"
                value={value}
                id={inputId}
                type="radio"
                aria-label={title}
                checked={rating === value}
                disabled={isSubmitting}
                onChange={handleRatingChange}
              />
              <label
                htmlFor={inputId}
                className="reviews__rating-label form__rating-label"
                title={title}
              >
                <svg className="form__star-image" width="37" height="33">
                  <use xlinkHref="#icon-star" />
                </svg>
              </label>
            </Fragment>
          );
        })}
      </div>
      <textarea
        className="reviews__textarea form__textarea"
        id="review"
        name="review"
        placeholder="Tell how was your stay, what you like and what can be improved"
        value={comment}
        disabled={isSubmitting}
        onChange={handleCommentChange}
        minLength={OFFER_REVIEW_MIN_COMMENT_LENGTH}
        maxLength={OFFER_REVIEW_MAX_COMMENT_LENGTH}
      />
      <div className="reviews__button-wrapper">
        <p className="reviews__help">
          To submit review please make sure to set&nbsp;
          <span className="reviews__star">rating</span> and describe your stay
          between&nbsp;
          <b className="reviews__text-amount">
            {OFFER_REVIEW_MIN_COMMENT_LENGTH} and {OFFER_REVIEW_MAX_COMMENT_LENGTH} characters
          </b>
          .
        </p>
        <button
          className="reviews__submit form__submit button"
          type="submit"
          disabled={!canSubmit}
        >
          {isSubmitting ? 'Submitting...' : 'Submit'}
        </button>
      </div>

      {submitError && <p role="alert">{submitError}</p>}
    </form>
  );
}

export default OfferPageReviewForm;
