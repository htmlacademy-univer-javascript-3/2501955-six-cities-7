import { useMemo, type ReactElement } from 'react';
import { useAppSelector } from '@six-cities/hooks/use-app-selector';
import { getDisplayedNearOffers } from '@six-cities/store/current-offer/selectors';
import type { MapPoint } from '@six-cities/types/map-point';
import type { Offer } from '@six-cities/types/offer';
import type { OfferPreview } from '@six-cities/types/offer-preview';
import Map from '@six-cities/components/map/map';

type OfferPageMapProps = {
  offer: Offer;
};

function OfferPageMap({ offer }: OfferPageMapProps): ReactElement {
  const nearOffers: OfferPreview[] = useAppSelector(getDisplayedNearOffers);
  const points: MapPoint[] = useMemo(() => [
    { id: offer.id, ...offer.location },
    ...nearOffers.map(({ id, location }) => ({ id, ...location })),
  ], [offer, nearOffers]);

  return (
    <Map
      center={offer.city.location}
      points={points}
      activePointId={offer.id}
      layoutVariant="offerPage"
    />
  );
}

export default OfferPageMap;
