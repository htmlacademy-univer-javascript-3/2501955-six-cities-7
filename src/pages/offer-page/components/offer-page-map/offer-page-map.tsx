import { useMemo, type ReactElement } from 'react';
import { useAppSelector } from '../../../../hooks/use-app-selector';
import { getDisplayedNearOffers } from '../../../../store/current-offer/selectors';
import type { MapPoint } from '../../../../types/map-point';
import type { Offer } from '../../../../types/offer';
import type { OfferPreview } from '../../../../types/offer-preview';
import Map from '../../../../components/map/map';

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
