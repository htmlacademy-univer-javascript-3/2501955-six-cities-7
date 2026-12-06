import classNames from 'classnames';
import { useCallback, useMemo, useState, type ReactElement } from 'react';
import { Helmet } from 'react-helmet-async';
import type { CityName } from '../../enums/city-name';
import { RequestStatus } from '../../enums/request-status';
import { useAppDispatch } from '../../hooks/use-app-dispatch';
import { useAppSelector } from '../../hooks/use-app-selector';
import type { MapPoint } from '../../types/map-point';
import type { OfferPreview } from '../../types/offer-preview';
import { setCurrentCity } from '../../store/app/app';
import { getCurrentCity } from '../../store/app/selectors';
import { getCurrentCityOfferPreviews, getOffersStatus } from '../../store/offers/selectors';
import Loader from '../../components/loader/loader';
import Map from '../../components/map/map';
import MainPageEmptyState from './components/main-page-empty-state/main-page-empty-state';
import MainPageOffersList from './components/main-page-offers-list/main-page-offers-list';
import MainPageTabs from './components/main-page-tabs/main-page-tabs';

function MainPage(): ReactElement {
  const [hoveredOfferId, setHoveredOfferId] = useState<string | null>(null);
  const dispatch = useAppDispatch();

  const activeTab: CityName = useAppSelector(getCurrentCity);
  const activeTabOffers: OfferPreview[] = useAppSelector(getCurrentCityOfferPreviews);
  const [firstOffer] = activeTabOffers;
  const offersStatus: RequestStatus = useAppSelector(getOffersStatus);
  const points: MapPoint[] = useMemo(
    () => activeTabOffers.map(({ id, location }) => ({ id, ...location })),
    [activeTabOffers],
  );

  const handleTabChange = useCallback((cityName: CityName): void => {
    setHoveredOfferId(null);
    dispatch(setCurrentCity(cityName));
  }, [dispatch]);

  const isEmpty: boolean = offersStatus === RequestStatus.Succeeded && !firstOffer;
  let placesContent: ReactElement | null = null;
  let mapContent: ReactElement | null = null;

  switch (offersStatus) {
    case RequestStatus.Pending:
      placesContent = <Loader label="Loading offers..." />;
      break;
    case RequestStatus.Failed:
      placesContent = <p role="alert">Could not load offers. Please try again later.</p>;
      break;
    case RequestStatus.Succeeded:
      if (!firstOffer) {
        placesContent = <MainPageEmptyState currentCity={activeTab} />;
        break;
      }

      placesContent = (
        <MainPageOffersList
          offers={activeTabOffers}
          offersCityName={activeTab}
          onOfferHover={setHoveredOfferId}
        />
      );
      mapContent = (
        <Map
          center={firstOffer.city.location}
          points={points}
          activePointId={hoveredOfferId}
        />
      );
      break;
    case RequestStatus.Idle:
      break;
  }

  return (
    <>
      <Helmet>
        <title>6 cities | Offers in {activeTab}</title>
      </Helmet>

      <main
        className={classNames('page__main', 'page__main--index', {
          'page__main--index-empty': isEmpty,
        })}
      >
        <h1 className="visually-hidden">Cities</h1>
        <MainPageTabs
          activeTab={activeTab}
          onTabChange={handleTabChange}
        />
        <div className="cities">
          <div
            className={classNames('cities__places-container', 'container', {
              'cities__places-container--empty': isEmpty,
            })}
          >
            {placesContent}
            <div className="cities__right-section">
              {mapContent}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

export default MainPage;
