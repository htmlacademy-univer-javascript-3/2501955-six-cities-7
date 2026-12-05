import classNames from 'classnames';
import type { ReactElement } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AppRoute } from '../../../../enums/app-route';
import { useAppSelector } from '../../../../hooks/use-app-selector';
import { getIsFavoritesEmpty } from '../../../../store/favorites/selectors';
import Header from './components/header/header';

function RootLayout(): ReactElement {
  const { pathname } = useLocation();
  const isMainPage: boolean = pathname === String(AppRoute.Root);
  const isLoginPage: boolean = pathname === String(AppRoute.Login);
  const isFavoritesPage: boolean = pathname === String(AppRoute.Favorites);
  const isFavoritesEmpty: boolean = useAppSelector(getIsFavoritesEmpty);

  return (
    <div
      className={classNames('page', {
        'page--gray page--main': isMainPage,
        'page--gray page--login': isLoginPage,
        'page--favorites-empty': isFavoritesPage && isFavoritesEmpty,
      })}
    >
      <Header
        isMainPage={isMainPage}
        isLoginPage={isLoginPage}
      />
      <Outlet />
    </div>
  );
}

export default RootLayout;
