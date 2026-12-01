import { useState, type ReactElement } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { AppRoute } from '../../enums/app-route';
import type { CityName } from '../../enums/city-name';
import { useAppDispatch } from '../../hooks/use-app-dispatch';
import { setCurrentCity } from '../../store/actions';
import { getRandomCity } from './utils/get-random-city';

function LoginPage(): ReactElement {
  const [city] = useState<CityName>(() => getRandomCity());
  const dispatch = useAppDispatch();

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
            <form className="login__form form" action="#" method="post">
              <div className="login__input-wrapper form__input-wrapper">
                <label className="visually-hidden">E-mail</label>
                <input
                  className="login__input form__input"
                  type="email"
                  name="email"
                  placeholder="Email"
                  required
                />
              </div>
              <div className="login__input-wrapper form__input-wrapper">
                <label className="visually-hidden">Password</label>
                <input
                  className="login__input form__input"
                  type="password"
                  name="password"
                  placeholder="Password"
                  required
                />
              </div>
              <button
                className="login__submit form__submit button"
                type="submit"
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
