import classNames from 'classnames';
import { type ReactElement, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AppRoute } from '../../../../enums/app-route';
import { useAppDispatch } from '../../../../hooks/use-app-dispatch';
import { useAppSelector } from '../../../../hooks/use-app-selector';
import { fetchFavorites, fetchOffers } from '../../../../store/actions';
import { getIsAuthorized } from '../../../../store/selectors';
import { isAppRoute } from '../../../../utils/is-app-route';
import Header from './components/header/header';

function RootLayout(): ReactElement {
  const { pathname } = useLocation();
  const route: AppRoute | null = isAppRoute(pathname) ? pathname : null;
  const isMainPage: boolean = route === AppRoute.Root;
  const isLoginPage: boolean = route === AppRoute.Login;
  const isFavoritesPage: boolean = route === AppRoute.Favorites;

  const dispatch = useAppDispatch();
  const isAuthorized: boolean = useAppSelector(getIsAuthorized);
  const favoritesCount: number = useAppSelector((state) => state.favorites.length);

  useEffect(() => {
    dispatch(fetchOffers());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthorized) {
      dispatch(fetchFavorites());
    }
  }, [isAuthorized, dispatch]);

  return (
    <div
      className={classNames('page', {
        'page--gray page--main': isMainPage,
        'page--gray page--login': isLoginPage,
        'page--favorites-empty': isFavoritesPage && !favoritesCount,
      })}
    >
      <Header
        favoritesCount={favoritesCount}
        isMainPage={isMainPage}
        isLoginPage={isLoginPage}
      />
      <Outlet />
    </div>
  );
}

export default RootLayout;
