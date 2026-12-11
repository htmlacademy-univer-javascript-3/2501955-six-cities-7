import { useCallback, useMemo, useState } from 'react';
import type { CityName } from '@six-cities/enums/city-name';
import type { RequestStatus } from '@six-cities/enums/request-status';
import { useAppDispatch } from '@six-cities/hooks/use-app-dispatch';
import { useAppSelector } from '@six-cities/hooks/use-app-selector';
import { setCurrentCity } from '@six-cities/store/app/app';
import { getCurrentCity } from '@six-cities/store/app/selectors';
import { getCurrentCityOfferPreviews, getOffersStatus } from '@six-cities/store/offers/selectors';
import type { AppDispatch } from '@six-cities/types/app-state';
import type { MapPoint } from '@six-cities/types/map-point';
import type { OfferPreview } from '@six-cities/types/offer-preview';

type MainPageOffersState = {
  activeTab: CityName;
  activeTabOffers: OfferPreview[];
  offersStatus: RequestStatus;
  points: MapPoint[];
  hoveredOfferId: string | null;
  handleTabChange: (cityName: CityName) => void;
  handleOfferHover: (offerId: string | null) => void;
};

export function useMainPageOffers(): MainPageOffersState {
  const [hoveredOfferId, setHoveredOfferId] = useState<string | null>(null);
  const dispatch: AppDispatch = useAppDispatch();
  const activeTab: CityName = useAppSelector(getCurrentCity);
  const activeTabOffers: OfferPreview[] = useAppSelector(getCurrentCityOfferPreviews);
  const offersStatus: RequestStatus = useAppSelector(getOffersStatus);

  const points: MapPoint[] = useMemo(
    () => activeTabOffers.map(({ id, location }) => ({ id, ...location })),
    [activeTabOffers],
  );

  const handleTabChange = useCallback((cityName: CityName): void => {
    setHoveredOfferId(null);
    dispatch(setCurrentCity(cityName));
  }, [dispatch]);

  return {
    activeTab,
    activeTabOffers,
    offersStatus,
    points,
    hoveredOfferId,
    handleTabChange,
    handleOfferHover: setHoveredOfferId,
  };
}
