import { useEffect, useRef, useState, type FormEvent, type RefObject } from 'react';
import { useAppDispatch } from '../../../../../hooks/use-app-dispatch';
import { login } from '../../../../../store/user/api-actions';
import type { AppDispatch } from '../../../../../types/app-state';

const PASSWORD_LETTER_PATTERN: RegExp = /[A-Za-z]/;
const PASSWORD_DIGIT_PATTERN: RegExp = /[0-9]/;

type LoginRequest = ReturnType<ReturnType<typeof login>>;

type LoginFormState = {
  emailRef: RefObject<HTMLInputElement>;
  passwordRef: RefObject<HTMLInputElement>;
  isSubmitting: boolean;
  loginError: string | null;
  handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export function useLoginForm(): LoginFormState {
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const emailRef: RefObject<HTMLInputElement> = useRef<HTMLInputElement>(null);
  const passwordRef: RefObject<HTMLInputElement> = useRef<HTMLInputElement>(null);
  const loginRequestRef = useRef<LoginRequest | null>(null);
  const dispatch: AppDispatch = useAppDispatch();

  useEffect(() => () => {
    loginRequestRef.current?.abort();
    loginRequestRef.current = null;
  }, []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (loginRequestRef.current) {
      return;
    }

    const email: string | undefined = emailRef.current?.value;
    const password: string | undefined = passwordRef.current?.value;
    if (email === undefined || password === undefined) {
      setLoginError('Email and password are required');
      return;
    }
    if (!PASSWORD_LETTER_PATTERN.test(password) || !PASSWORD_DIGIT_PATTERN.test(password)) {
      setLoginError('Password must contain at least one Latin letter and one digit');
      return;
    }

    setLoginError(null);
    setIsSubmitting(true);

    const request: LoginRequest = dispatch(login({ email, password }));
    loginRequestRef.current = request;

    void request.then((result) => {
      if (loginRequestRef.current !== request) {
        return;
      }

      loginRequestRef.current = null;
      setIsSubmitting(false);
      if (login.rejected.match(result)) {
        setLoginError(result.payload ?? 'Could not sign in. Please try again later');
      }
    });
  };

  return { emailRef, passwordRef, isSubmitting, loginError, handleSubmit };
}
