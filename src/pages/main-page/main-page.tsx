import classNames from 'classnames';
import type { ReactElement } from 'react';
import { Helmet } from 'react-helmet-async';
import { RequestStatus } from '@six-cities/enums/request-status';
import { useMainPageOffers } from './hooks/use-main-page-offers';
import Loader from '@six-cities/components/loader/loader';
import Map from '@six-cities/components/map/map';
import MainPageEmptyState from './components/main-page-empty-state/main-page-empty-state';
import MainPageOffersList from './components/main-page-offers-list/main-page-offers-list';
import MainPageTabs from './components/main-page-tabs/main-page-tabs';

function MainPage(): ReactElement {
  const {
    activeTab,
    activeTabOffers,
    offersStatus,
    points,
    hoveredOfferId,
    handleTabChange,
    handleOfferHover,
  } = useMainPageOffers();
  const [firstOffer] = activeTabOffers;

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
          onOfferHover={handleOfferHover}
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
