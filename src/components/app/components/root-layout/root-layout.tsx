import classNames from 'classnames';
import type { ReactElement } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AppRoute } from '../../../../enums/app-route';
import { useAppSelector } from '../../../../hooks/use-app-selector';
import { getFavoritesCount } from '../../../../store/favorites/selectors';
import { isAppRoute } from '../../../../utils/is-app-route';
import Header from './components/header/header';

function RootLayout(): ReactElement {
  const { pathname } = useLocation();
  const route: AppRoute | null = isAppRoute(pathname) ? pathname : null;
  const isMainPage: boolean = route === AppRoute.Root;
  const isLoginPage: boolean = route === AppRoute.Login;
  const isFavoritesPage: boolean = route === AppRoute.Favorites;
  const favoritesCount: number = useAppSelector(getFavoritesCount);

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
