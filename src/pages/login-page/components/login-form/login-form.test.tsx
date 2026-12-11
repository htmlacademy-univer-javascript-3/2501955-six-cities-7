import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, type FormEvent } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useLoginForm } from './hooks/use-login-form';
import LoginForm from './login-form';

vi.mock('./hooks/use-login-form', () => ({ useLoginForm: vi.fn() }));

describe('LoginForm', () => {
  function renderLoginForm(overrides: Partial<ReturnType<typeof useLoginForm>> = {}): void {
    vi.mocked(useLoginForm).mockReturnValue({
      emailRef: createRef<HTMLInputElement>(),
      passwordRef: createRef<HTMLInputElement>(),
      isSubmitting: false,
      loginError: null,
      handleSubmit: vi.fn(),
      ...overrides,
    });
    render(<LoginForm />);
  }

  afterEach(() => {
    vi.mocked(useLoginForm).mockReset();
  });

  describe('Empty form', () => {
    beforeEach(() => renderLoginForm());

    it.each(['E-mail', 'Password'])('should show the %s field', (label) => {
      expect(screen.getByLabelText(label)).toBeVisible();
    });
  });

  describe('Submission', () => {
    const handleSubmit: ReturnType<typeof vi.fn<[FormEvent<HTMLFormElement>], void>> = vi.fn((event) => {
      event.preventDefault();
    });

    beforeEach(() => {
      handleSubmit.mockClear();
      renderLoginForm({ handleSubmit });
    });

    it('should submit the form when both fields are filled and Sign in is clicked', async () => {
      const user: ReturnType<typeof userEvent.setup> = userEvent.setup();

      await user.type(screen.getByLabelText('E-mail'), 'guest@example.com');
      await user.type(screen.getByLabelText('Password'), 'pass1');
      await user.click(screen.getByRole('button', { name: 'Sign in' }));

      expect(handleSubmit).toHaveBeenCalledTimes(1);
    });

    it('should not submit the form when the email has an invalid format', async () => {
      const email: HTMLElement = screen.getByLabelText('E-mail');
      fireEvent.change(email, { target: { value: 'invalid-email' } });
      fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'pass1' } });

      await userEvent.setup().click(screen.getByRole('button', { name: 'Sign in' }));

      expect(email).toBeInvalid();
      expect(handleSubmit).not.toHaveBeenCalled();
    });
  });

  describe('Pending sign-in', () => {
    beforeEach(() => renderLoginForm({ isSubmitting: true }));

    it.each(['E-mail', 'Password'])('should disable the %s field', (label) => {
      expect(screen.getByLabelText(label)).toBeDisabled();
    });

    it('should disable the sign-in button', () => {
      expect(screen.getByRole('button', { name: 'Sign in' })).toBeDisabled();
    });
  });

  describe('Failed sign-in', () => {
    const loginError: string = 'Invalid email or password';

    beforeEach(() => renderLoginForm({ loginError }));

    it('should announce the login error', () => {
      expect(screen.getByRole('alert')).toHaveTextContent(loginError);
    });

    it('should allow another attempt', () => {
      expect(screen.getByRole('button', { name: 'Sign in' })).toBeEnabled();
    });
  });
});
