import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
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
