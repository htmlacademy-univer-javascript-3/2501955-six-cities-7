import classNames from 'classnames';
import type { ReactElement } from 'react';
import { Helmet } from 'react-helmet-async';
import { RequestStatus } from '@six-cities/enums/request-status';
import { useAppSelector } from '@six-cities/hooks/use-app-selector';
import { getFavoritesByCity, getFavoritesStatus, getIsFavoritesEmpty } from '@six-cities/store/favorites/selectors';
import type { FavoriteOfferGroup } from '@six-cities/types/favorite-offer-group';
import Loader from '@six-cities/components/loader/loader';
import Logo from '@six-cities/components/logo/logo';
import FavoritesPageEmptyState from './components/favorites-page-empty-state/favorites-page-empty-state';
import FavoritesPageLocationItem from './components/favorites-page-location-item/favorites-page-location-item';

function FavoritesPage(): ReactElement {
  const status: RequestStatus = useAppSelector(getFavoritesStatus);
  const isEmpty: boolean = useAppSelector(getIsFavoritesEmpty);
  const offersByCity: FavoriteOfferGroup[] = useAppSelector(getFavoritesByCity);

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
            {offersByCity.map(({ cityName, offers }) => (
              <FavoritesPageLocationItem
                key={cityName}
                cityName={cityName}
                offers={offers}
              />
            ))}
          </ul>
        </section>
      );
      break;
    }
    case RequestStatus.Idle:
    case RequestStatus.Pending:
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
