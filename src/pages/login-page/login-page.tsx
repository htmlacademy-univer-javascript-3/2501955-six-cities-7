import { useEffect, useRef, useState, type FormEvent, type MutableRefObject, type ReactElement, type RefObject } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { AppRoute } from '../../enums/app-route';
import type { CityName } from '../../enums/city-name';
import { useAppDispatch } from '../../hooks/use-app-dispatch';
import { setCurrentCity } from '../../store/app/app';
import { login } from '../../store/user/api-actions';
import type { AppDispatch } from '../../types/app-state';
import { getRandomCity } from './utils/get-random-city';

const PASSWORD_LETTER_PATTERN: RegExp = /[A-Za-z]/;
const PASSWORD_DIGIT_PATTERN: RegExp = /[0-9]/;

type LoginRequest = ReturnType<ReturnType<typeof login>>;

function LoginPage(): ReactElement {
  const [city] = useState<CityName>(() => getRandomCity());
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const emailRef: RefObject<HTMLInputElement> = useRef<HTMLInputElement>(null);
  const passwordRef: RefObject<HTMLInputElement> = useRef<HTMLInputElement>(null);
  const loginRequestRef: MutableRefObject<LoginRequest | null> = useRef<LoginRequest | null>(null);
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

  const handleCityChange = (): void => {
    dispatch(setCurrentCity(city));
  };

  return (
    <>
      <Helmet>
        <title>6 cities | Login</title>
      </Helmet>

      <main className="page__main page__main--login">
        <div className="page__login-container container">
          <section className="login">
            <h1 className="login__title">Sign in</h1>
            <form className="login__form form" onSubmit={handleSubmit}>
              <div className="login__input-wrapper form__input-wrapper">
                <label className="visually-hidden" htmlFor="login-email">E-mail</label>
                <input
                  ref={emailRef}
                  className="login__input form__input"
                  id="login-email"
                  type="email"
                  name="email"
                  placeholder="Email"
                  autoComplete="username"
                  disabled={isSubmitting}
                  required
                />
              </div>
              <div className="login__input-wrapper form__input-wrapper">
                <label className="visually-hidden" htmlFor="login-password">Password</label>
                <input
                  ref={passwordRef}
                  className="login__input form__input"
                  id="login-password"
                  type="password"
                  name="password"
                  placeholder="Password"
                  autoComplete="current-password"
                  disabled={isSubmitting}
                  required
                />
              </div>
              {loginError && <p role="alert">{loginError}</p>}
              <button
                className="login__submit form__submit button"
                type="submit"
                disabled={isSubmitting}
              >
                Sign in
              </button>
            </form>
          </section>
          <section className="locations locations--login locations--current">
            <div className="locations__item">
              <Link
                className="locations__item-link"
                to={AppRoute.Root}
                onClick={handleCityChange}
              >
                <span>{city}</span>
              </Link>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}

export default LoginPage;
