import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useAppDispatch } from '../../../../../../../hooks/use-app-dispatch';
import { postReview } from '../../../../../../../store/current-offer/api-actions';
import type { AppDispatch } from '../../../../../../../types/app-state';
import type { OfferQuery } from '../../../../../../../types/offer-query';
import { OFFER_REVIEW_MAX_COMMENT_LENGTH, OFFER_REVIEW_MIN_COMMENT_LENGTH } from '../constants/offer-review-comment-length';
import { OFFER_REVIEW_FORM_INITIAL_DATA } from '../constants/offer-review-form-initial-data';
import type { OfferReviewFormData } from '../types/offer-review-form-data';

type OfferReviewFormState = OfferReviewFormData & {
  canSubmit: boolean;
  isSubmitting: boolean;
  submitError: string | null;
  handleRatingChange: (event: ChangeEvent<HTMLInputElement>) => void;
  handleCommentChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export function useOfferReviewForm({ offerId, requestId }: OfferQuery): OfferReviewFormState {
  const dispatch: AppDispatch = useAppDispatch();
  const [formData, setFormData] = useState<OfferReviewFormData>(OFFER_REVIEW_FORM_INITIAL_DATA);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const { rating, comment }: OfferReviewFormData = formData;
  const trimmedComment: string = comment.trim();
  const isCommentValid: boolean =
    trimmedComment.length >= OFFER_REVIEW_MIN_COMMENT_LENGTH &&
    trimmedComment.length <= OFFER_REVIEW_MAX_COMMENT_LENGTH;
  const canSubmit = rating !== null && isCommentValid && !isSubmitting;

  const handleRatingChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setFormData((previousData) => ({
      ...previousData,
      rating: Number(event.target.value),
    }));
  };

  const handleCommentChange = (event: ChangeEvent<HTMLTextAreaElement>): void => {
    setFormData((previousData) => ({
      ...previousData,
      comment: event.target.value,
    }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (!canSubmit) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    void dispatch(postReview({ offerId, requestId, rating, comment: trimmedComment })).then((result) => {
      setIsSubmitting(false);
      if (postReview.fulfilled.match(result)) {
        setFormData(OFFER_REVIEW_FORM_INITIAL_DATA);
      } else {
        setSubmitError('Failed to submit a review. Try again');
      }
    });
  };

  return {
    rating,
    comment,
    canSubmit,
    isSubmitting,
    submitError,
    handleRatingChange,
    handleCommentChange,
    handleSubmit,
  };
}
