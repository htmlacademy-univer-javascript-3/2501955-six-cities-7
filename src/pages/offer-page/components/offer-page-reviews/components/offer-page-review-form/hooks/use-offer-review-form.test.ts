import { act, renderHook, waitFor, type RenderHookResult } from '@testing-library/react';
import { StatusCodes } from 'http-status-codes';
import type { ChangeEvent } from 'react';
import { beforeEach, describe, expect, it } from 'vitest';
import { APIRoute } from '@six-cities/enums/api-route';
import { makeCurrentOfferProcess } from '@six-cities/testing/mocks/make-current-offer-process';
import { makeOfferReview } from '@six-cities/testing/mocks/make-offer-review';
import { createDeferredPromise } from '@six-cities/testing/utils/create-deferred-promise';
import { createTestProviders } from '@six-cities/testing/utils/create-test-providers';
import { submitForm } from '@six-cities/testing/utils/submit-form';
import type { OfferQuery } from '@six-cities/types/offer-query';
import type { OfferReview } from '@six-cities/types/offer-review';
import { OFFER_REVIEW_MAX_COMMENT_LENGTH, OFFER_REVIEW_MIN_COMMENT_LENGTH } from '../constants/offer-review-comment-length';
import { useOfferReviewForm } from './use-offer-review-form';

type ReviewHook = RenderHookResult<ReturnType<typeof useOfferReviewForm>, unknown>;
type ReviewContext = ReviewHook & ReturnType<typeof createTestProviders>;

describe('useOfferReviewForm', () => {
  const { offerId, requestId } = makeCurrentOfferProcess();
  const query: OfferQuery = { offerId, requestId };
  const endpoint: string = `${APIRoute.Comments}/${offerId}`;
  const validComment: string = 'a'.repeat(OFFER_REVIEW_MIN_COMMENT_LENGTH);
  const review: OfferReview = makeOfferReview({ comment: validComment, rating: 5 });
  let context: ReviewContext;

  beforeEach(() => {
    const providers: ReturnType<typeof createTestProviders> = createTestProviders({ currentOffer: makeCurrentOfferProcess(query) });
    context = { ...providers, ...renderHook(() => useOfferReviewForm(query), providers) };
  });

  function changeRating(rating: number): void {
    const event: ChangeEvent<HTMLInputElement> = { target: { value: String(rating) } } as ChangeEvent<HTMLInputElement>;
    act(() => context.result.current.handleRatingChange(event));
  }

  function changeComment(comment: string): void {
    const event: ChangeEvent<HTMLTextAreaElement> = { target: { value: comment } } as ChangeEvent<HTMLTextAreaElement>;
    act(() => context.result.current.handleCommentChange(event));
  }

  describe('Validation', () => {
    it('should require a rating to submit a valid comment', () => {
      changeComment(validComment);

      expect(context.result.current.canSubmit).toBe(false);
    });

    it.each([
      [OFFER_REVIEW_MIN_COMMENT_LENGTH - 1, false],
      [OFFER_REVIEW_MIN_COMMENT_LENGTH, true],
      [OFFER_REVIEW_MAX_COMMENT_LENGTH, true],
      [OFFER_REVIEW_MAX_COMMENT_LENGTH + 1, false],
    ])('should validate a trimmed comment of %s characters', (length, expected) => {
      changeRating(review.rating);
      changeComment(`  ${'a'.repeat(length)}  `);

      expect(context.result.current.canSubmit).toBe(expected);
    });

    it('should not submit an invalid review', () => {
      submitForm(context.result.current.handleSubmit);

      expect(context.mockApi.history.post).toHaveLength(0);
    });
  });

  describe('Submission', () => {
    beforeEach(() => {
      changeRating(review.rating);
      changeComment(`  ${validComment}  `);
    });

    it('should send a trimmed comment with the selected rating', async () => {
      context.mockApi.onPost(endpoint, { comment: validComment, rating: review.rating }).reply(StatusCodes.CREATED, review);

      submitForm(context.result.current.handleSubmit);

      await waitFor(() => expect(context.store.getState().currentOffer?.reviews).toEqual([review]));
    });

    it('should reset the form after a successful submission', async () => {
      context.mockApi.onPost(endpoint).reply(StatusCodes.CREATED, review);

      submitForm(context.result.current.handleSubmit);

      await waitFor(() => expect(context.result.current).toMatchObject({ comment: '', rating: null, isSubmitting: false }));
    });

    it('should keep the entered data and show an error when submission fails', async () => {
      context.mockApi.onPost(endpoint).reply(StatusCodes.INTERNAL_SERVER_ERROR);

      submitForm(context.result.current.handleSubmit);

      await waitFor(() => expect(context.result.current).toMatchObject({
        comment: `  ${validComment}  `,
        rating: review.rating,
        submitError: 'Failed to submit a review. Try again',
      }));
    });

    it('should prevent another submission while the first is pending', async () => {
      const response: ReturnType<typeof createDeferredPromise<[StatusCodes, OfferReview]>> = createDeferredPromise();
      context.mockApi.onPost(endpoint).reply(() => response.promise);

      submitForm(context.result.current.handleSubmit);
      submitForm(context.result.current.handleSubmit);

      expect(context.mockApi.history.post).toHaveLength(1);
      await act(async () => {
        response.resolve([StatusCodes.CREATED, review]);
        await response.promise;
      });
    });
  });
});
