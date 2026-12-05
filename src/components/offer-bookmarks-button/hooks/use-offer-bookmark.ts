import { useNavigate } from 'react-router-dom';
import { AppRoute } from '../../../enums/app-route';
import { AuthorizationStatus } from '../../../enums/authorization-status';
import { useAppDispatch } from '../../../hooks/use-app-dispatch';
import { useAppSelector } from '../../../hooks/use-app-selector';
import { changeFavoriteStatus } from '../../../store/favorites/api-actions';
import { getCanChangeFavoriteStatus, getIsFavorite } from '../../../store/favorites/selectors';
import { getAuthorizationStatus } from '../../../store/user/selectors';
import type { AppDispatch } from '../../../types/app-state';

type OfferBookmarkState = {
  isInBookmarks: boolean;
  isDisabled: boolean;
  handleBookmarkClick: () => void;
};

export function useOfferBookmark(offerId: string): OfferBookmarkState {
  const authorizationStatus: AuthorizationStatus = useAppSelector(getAuthorizationStatus);
  const isInBookmarks: boolean = useAppSelector((state) => getIsFavorite(state, offerId));
  const canChangeStatus: boolean = useAppSelector((state) => getCanChangeFavoriteStatus(state, offerId));
  const isDisabled: boolean = authorizationStatus !== AuthorizationStatus.NoAuth && !canChangeStatus;
  const dispatch: AppDispatch = useAppDispatch();
  const navigate = useNavigate();

  const handleBookmarkClick = (): void => {
    if (authorizationStatus === AuthorizationStatus.NoAuth) {
      navigate(AppRoute.Login);

      return;
    }

    if (canChangeStatus) {
      void dispatch(changeFavoriteStatus(offerId));
    }
  };

  return { isInBookmarks, isDisabled, handleBookmarkClick };
}
