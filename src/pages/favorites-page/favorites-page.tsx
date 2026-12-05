import classNames from 'classnames';
import type { ReactElement } from 'react';
import { Helmet } from 'react-helmet-async';
import type { CityName } from '../../enums/city-name';
import { RequestStatus } from '../../enums/request-status';
import { useAppSelector } from '../../hooks/use-app-selector';
import { getFavoritesByCity, getFavoritesStatus, getIsFavoritesEmpty, type OffersByCity } from '../../store/favorites/selectors';
import Loader from '../../components/loader/loader';
import Logo from '../../components/logo/logo';
import FavoritesPageEmptyState from './components/favorites-page-empty-state.tsx/favorites-page-empty-state';
import FavoritesPageLocationItem from './components/favorites-page-location-item/favorites-page-location-item';

function FavoritesPage(): ReactElement {
  const status: RequestStatus = useAppSelector(getFavoritesStatus);
  const isEmpty: boolean = useAppSelector(getIsFavoritesEmpty);
  const offersByCity: OffersByCity = useAppSelector(getFavoritesByCity);

  let content: ReactElement;

  switch (status) {
    case RequestStatus.Failed:
      content = <p role="alert">Could not load favorites. Please try again later</p>;
      break;
    case RequestStatus.Succeeded: {
      if (isEmpty) {
        content = <FavoritesPageEmptyState />;
        break;
      }

      content = (
        <section className="favorites">
          <h1 className="favorites__title">Saved listing</h1>
          <ul className="favorites__list">
            {Object.entries(offersByCity).map(([cityName, cityOffers]) => (
              <FavoritesPageLocationItem
                key={cityName}
                cityName={cityName as CityName}
                offers={cityOffers}
              />
            ))}
          </ul>
        </section>
      );
      break;
    }
    default:
      content = <Loader label="Loading favorites..." />;
  }

  return (
    <>
      <Helmet>
        <title>6 cities | Favorites</title>
      </Helmet>

      <main
        className={classNames('page__main', 'page__main--favorites', {
          'page__main--favorites-empty': isEmpty,
        })}
      >
        <div className="page__favorites-container container">
          {content}
        </div>
      </main>
      <footer className={classNames('footer', { container: !isEmpty })}>
        <Logo withLink isFooterLogo />
      </footer>
    </>
  );
}

export default FavoritesPage;
