import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ChangeEvent, FormEvent } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { makeOfferReview } from '@six-cities/testing/mocks/make-offer-review';
import { useOfferReviewForm } from './hooks/use-offer-review-form';
import OfferPageReviewForm from './offer-page-review-form';

vi.mock('./hooks/use-offer-review-form', () => ({ useOfferReviewForm: vi.fn() }));

describe('OfferPageReviewForm', () => {
  function renderReviewForm(overrides: Partial<ReturnType<typeof useOfferReviewForm>> = {}): void {
    vi.mocked(useOfferReviewForm).mockReturnValue({
      rating: null,
      comment: '',
      canSubmit: false,
      isSubmitting: false,
      submitError: null,
      handleRatingChange: vi.fn(),
      handleCommentChange: vi.fn(),
      handleSubmit: vi.fn(),
      ...overrides,
    });
    render(<OfferPageReviewForm offerId="offer-1" requestId="offer-request" />);
  }

  afterEach(() => {
    vi.mocked(useOfferReviewForm).mockReset();
  });

  describe('Empty form', () => {
    beforeEach(() => renderReviewForm());

    it('should show five unselected rating options', () => {
      expect(screen.getAllByRole('radio', { checked: false })).toHaveLength(5);
      expect(screen.queryByRole('radio', { checked: true })).not.toBeInTheDocument();
    });

    it('should start with an empty comment', () => {
      expect(screen.getByRole('textbox', { name: 'Your review' })).toHaveValue('');
    });

    it('should disable submission while the form is empty', () => {
      expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
    });
  });

  describe('Pending submission', () => {
    beforeEach(() => {
      const { comment, rating } = makeOfferReview();
      renderReviewForm({ comment, rating, isSubmitting: true });
    });

    it('should disable the rating options', () => {
      screen.getAllByRole('radio').forEach((input) => expect(input).toBeDisabled());
    });

    it('should disable editing the comment', () => {
      expect(screen.getByRole('textbox', { name: 'Your review' })).toBeDisabled();
    });

    it('should disable the submit button and show the pending label', () => {
      expect(screen.getByRole('button', { name: 'Submitting...' })).toBeDisabled();
    });
  });

  describe('Form controls', () => {
    it('should pass the selected rating to its change handler', async () => {
      const handleRatingChange: ReturnType<typeof vi.fn<[ChangeEvent<HTMLInputElement>], void>> = vi.fn();
      renderReviewForm({ handleRatingChange });

      await userEvent.setup().click(screen.getByTitle('perfect'));

      expect(handleRatingChange).toHaveBeenCalledTimes(1);
    });

    it('should pass comment edits to the change handler', async () => {
      const handleCommentChange: ReturnType<typeof vi.fn<[ChangeEvent<HTMLTextAreaElement>], void>> = vi.fn();
      renderReviewForm({ handleCommentChange });

      await userEvent.setup().type(screen.getByRole('textbox', { name: 'Your review' }), 'a');

      expect(handleCommentChange).toHaveBeenCalledTimes(1);
    });

    it('should call the submit handler when a valid review is submitted', async () => {
      const handleSubmit: ReturnType<typeof vi.fn<[FormEvent<HTMLFormElement>], void>> = vi.fn((event) => {
        event.preventDefault();
      });
      renderReviewForm({ canSubmit: true, handleSubmit });

      await userEvent.setup().click(screen.getByRole('button', { name: 'Submit' }));

      expect(handleSubmit).toHaveBeenCalledTimes(1);
    });
  });

  describe('Failed submission', () => {
    const { comment, rating } = makeOfferReview();
    const submitError: string = 'Failed to submit a review. Try again';

    beforeEach(() => renderReviewForm({ comment, rating, canSubmit: true, submitError }));

    it('should show the submission error', () => {
      expect(screen.getByRole('alert')).toHaveTextContent(submitError);
    });

    it('should keep the entered comment', () => {
      expect(screen.getByRole('textbox', { name: 'Your review' })).toHaveValue(comment);
    });

    it('should keep the selected rating', () => {
      expect(screen.getByRole('radio', { checked: true })).toHaveAttribute('value', String(rating));
    });

    it('should allow another attempt', () => {
      expect(screen.getByRole('button', { name: 'Submit' })).toBeEnabled();
    });
  });
});
