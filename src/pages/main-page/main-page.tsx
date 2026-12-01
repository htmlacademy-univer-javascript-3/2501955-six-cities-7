import classNames from 'classnames';
import { useState, type ReactElement } from 'react';
import { Helmet } from 'react-helmet-async';
import type { CityName } from '../../enums/city-name';
import { useAppDispatch } from '../../hooks/use-app-dispatch';
import { useAppSelector } from '../../hooks/use-app-selector';
import type { OfferLocation } from '../../types/offer-location';
import type { OfferPreview } from '../../types/offer-preview';
import { getCurrentCityOfferPreviews } from '../../store/selectors';
import Map from '../../components/map/map';
import MainPageEmptyState from './components/main-page-empty-state/main-page-empty-state';
import MainPageOffersList from './components/main-page-offers-list/main-page-offers-list';
import MainPageTabs from './components/main-page-tabs/main-page-tabs';
import { setCurrentCity } from '../../store/actions';


function MainPage(): ReactElement {
  const [hoveredOfferId, setHoveredOfferId] = useState<string | null>(null);
  const dispatch = useAppDispatch();

  const activeTab: CityName = useAppSelector((state) => state.currentCity);
  const activeTabOffers: OfferPreview[] = useAppSelector(getCurrentCityOfferPreviews);
  const activeTabLocation: OfferLocation | undefined = activeTabOffers[0]?.city.location;
  const isEmpty: boolean = !activeTabOffers.length;

  const handleTabChange = (cityName: CityName): void => {
    setHoveredOfferId(null);
    dispatch(setCurrentCity(cityName));
  };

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
            {isEmpty ? (
              <MainPageEmptyState currentCity={activeTab} />
            ) : (
              <MainPageOffersList
                offers={activeTabOffers}
                offersCityName={activeTab}
                onOfferHover={setHoveredOfferId}
              />
            )}
            <div className="cities__right-section">
              {!isEmpty && (
                <Map
                  center={activeTabLocation}
                  points={activeTabOffers.map((offer) => ({
                    id: offer.id,
                    ...offer.location
                  }))}
                  activePointId={hoveredOfferId}
                />
              )}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

export default MainPage;
