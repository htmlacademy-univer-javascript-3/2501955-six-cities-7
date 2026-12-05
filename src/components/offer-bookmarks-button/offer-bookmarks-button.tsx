import classNames from 'classnames';
import type { ReactElement } from 'react';
import { OFFER_BOOKMARKS_BUTTON_LAYOUT_VARIANTS } from './constants/offer-bookmarks-button-layout-variants';
import { useOfferBookmark } from './hooks/use-offer-bookmark';
import type { OfferBookmarksButtonLayoutVariant } from './types/offer-bookmarks-button-layout-variant';

type OfferBookmarksButtonProps = {
  offerId: string;
  isFullSize?: boolean;
};

function OfferBookmarksButton({
  offerId,
  isFullSize = false,
}: OfferBookmarksButtonProps): ReactElement {
  const { isInBookmarks, isDisabled, handleBookmarkClick } = useOfferBookmark(offerId);
  const layoutVariant: OfferBookmarksButtonLayoutVariant = OFFER_BOOKMARKS_BUTTON_LAYOUT_VARIANTS[isFullSize ? 'offer' : 'card'];

  return (
    <button
      className={classNames(layoutVariant.className, 'button', {
        [layoutVariant.activeClassName]: isInBookmarks,
      })}
      type="button"
      disabled={isDisabled}
      onClick={handleBookmarkClick}
    >
      <svg
        className={layoutVariant.iconClassName}
        width={layoutVariant.iconWidth}
        height={layoutVariant.iconHeight}
      >
        <use xlinkHref="#icon-bookmark" />
      </svg>
      <span className="visually-hidden">
        {isInBookmarks ? 'In bookmarks' : 'To bookmarks'}
      </span>
    </button>
  );
}

export default OfferBookmarksButton;
