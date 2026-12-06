import { useState, type ReactElement } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { AppRoute } from '@six-cities/enums/app-route';
import type { CityName } from '@six-cities/enums/city-name';
import { useAppDispatch } from '@six-cities/hooks/use-app-dispatch';
import { setCurrentCity } from '@six-cities/store/app/app';
import type { AppDispatch } from '@six-cities/types/app-state';
import { getRandomCity } from './utils/get-random-city';
import LoginForm from './components/login-form/login-form';

function LoginPage(): ReactElement {
  const [city] = useState<CityName>(getRandomCity);
  const dispatch: AppDispatch = useAppDispatch();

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
            <LoginForm />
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
