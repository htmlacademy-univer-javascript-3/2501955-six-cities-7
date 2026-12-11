import { memo, type ReactElement, useMemo, useState } from 'react';
import type { CityName } from '@six-cities/enums/city-name';
import type { OfferPreview } from '@six-cities/types/offer-preview';
import { addPluralEnding } from '@six-cities/utils/add-plural-ending';
import { OFFER_COMPARATORS } from './constants/offer-comparators';
import { OffersListSortState } from './enums/offers-list-sort-state';
import OfferCard from '@six-cities/components/offer-card/offer-card';
import OffersListSort from './components/offers-list-sort/offers-list-sort';

type MainPageOffersListProps = {
  offers: OfferPreview[];
  offersCityName: CityName;
  onOfferHover: (offerId: string | null) => void;
};

function MainPageOffersList({
  offers,
  offersCityName,
  onOfferHover,
}: MainPageOffersListProps): ReactElement {
  const [activeSortState, setActiveSortState] = useState(OffersListSortState.Popular);

  const sortedOffers: OfferPreview[] = useMemo(() => {
    if (activeSortState === OffersListSortState.Popular) {
      return offers;
    }

    return [...offers].sort(OFFER_COMPARATORS[activeSortState]);
  }, [activeSortState, offers]);

  return (
    <section className="cities__places places">
      <h2 className="visually-hidden">Places</h2>
      <b className="places__found">
        {`${offers.length} place${addPluralEnding(offers.length)} to stay in ${offersCityName}`}
      </b>
      <OffersListSort
        activeSortState={activeSortState}
        onSortStateChange={setActiveSortState}
      />
      <div className="cities__places-list places__list tabs__content">
        {sortedOffers.map((offer) => (
          <OfferCard
            key={offer.id}
            offer={offer}
            onMouseEnter={() => onOfferHover(offer.id)}
            onMouseLeave={() => onOfferHover(null)}
          />
        ))}
      </div>
    </section>
  );
}

const MemoizedMainPageOffersList = memo(MainPageOffersList);

export default MemoizedMainPageOffersList;
