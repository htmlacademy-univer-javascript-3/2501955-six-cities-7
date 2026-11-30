import type { ReactElement } from 'react';
import { Link } from 'react-router-dom';
import { AppRoute } from '../../../../enums/app-route';
import type { CityName } from '../../../../enums/city-name';
import { useAppDispatch } from '../../../../hooks/use-app-dispatch';
import { setCurrentCity } from '../../../../store/actions';
import type { OfferPreview } from '../../../../types/offer-preview';
import OfferCard from '../../../../components/offer-card/offer-card';

type FavoritesPageLocationItemProps = {
  cityName: CityName;
  offers: OfferPreview[];
};

function FavoritesPageLocationItem({
  cityName,
  offers
}: FavoritesPageLocationItemProps): ReactElement {
  const dispatch = useAppDispatch();

  const handleLocationClick = (): void => {
    dispatch(setCurrentCity(cityName));
  };

  return (
    <li className="favorites__locations-items">
      <div className="favorites__locations locations locations--current">
        <div className="locations__item">
          <Link
            className="locations__item-link"
            to={`${AppRoute.Root}`}
            onClick={handleLocationClick}
          >
            <span>{cityName}</span>
          </Link>
        </div>
      </div>
      <div className="favorites__places">
        {offers.map((offer) => (
          <OfferCard
            key={offer.id}
            offer={offer}
            layoutVariant='favorites'
          />
        ))}
      </div>
    </li>
  );
}

export default FavoritesPageLocationItem;
