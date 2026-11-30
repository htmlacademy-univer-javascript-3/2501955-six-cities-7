import classNames from 'classnames';
import type { ReactElement } from 'react';
import { Helmet } from 'react-helmet-async';
import type { CityName } from '../../enums/city-name';
import { useAppSelector } from '../../hooks/use-app-selector';
import type { OfferPreview } from '../../types/offer-preview';
import Logo from '../../components/logo/logo';
import FavoritesPageEmptyState from './components/favorites-page-empty-state.tsx/favorites-page-empty-state';
import FavoritesPageLocationItem from './components/favorites-page-location-item/favorites-page-location-item';

type OffersByCity = Partial<Record<CityName, OfferPreview[]>>;

const getOffersByCity = (offers: OfferPreview[]): OffersByCity => offers.reduce<OffersByCity>(
  (result, offer) => {
    const cityName: CityName = offer.city.name;
    (result[cityName] ??= []).push(offer);

    return result;
  },
  {}
);

function FavoritesPage(): ReactElement {
  const offers: OfferPreview[] = useAppSelector((state) => state.favorites);

  const offersByCity: OffersByCity = getOffersByCity(offers);
  const isEmpty: boolean = !offers.length;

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
          {isEmpty ? (
            <FavoritesPageEmptyState />
          ) : (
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
          )}
        </div>
      </main>
      <footer className={classNames('footer', { container: !isEmpty })}>
        <Logo withLink isFooterLogo />
      </footer>
    </>
  );
}

export default FavoritesPage;
