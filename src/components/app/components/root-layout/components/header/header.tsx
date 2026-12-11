import type { ReactElement } from 'react';
import { Link } from 'react-router-dom';
import { AppRoute } from '@six-cities/enums/app-route';
import { AuthorizationStatus } from '@six-cities/enums/authorization-status';
import { useAppSelector } from '@six-cities/hooks/use-app-selector';
import { getFavoritesCount } from '@six-cities/store/favorites/selectors';
import { getUser } from '@six-cities/store/user/selectors';
import type { UserState } from '@six-cities/types/user-state';
import { useSignOut } from './hooks/use-sign-out';
import Logo from '@six-cities/components/logo/logo';

type HeaderProps = {
  isMainPage: boolean;
  isLoginPage: boolean;
};

function Header({
  isMainPage,
  isLoginPage,
}: HeaderProps): ReactElement {
  const favoritesCount: number = useAppSelector(getFavoritesCount);
  const { authorizationStatus, email }: UserState = useAppSelector(getUser);
  const isAuthorized: boolean = authorizationStatus === AuthorizationStatus.Auth;
  const shouldShowNavigation: boolean = !isLoginPage && authorizationStatus !== AuthorizationStatus.Unknown;
  const { isSigningOut, hasSignOutError, handleSignOut } = useSignOut();

  return (
    <header className="header">
      <div className="container">
        <div className="header__wrapper">
          <div className="header__left">
            <Logo withLink={!isMainPage} />
          </div>
          {shouldShowNavigation && (
            <nav className="header__nav">
              <ul className="header__nav-list">
                <li className="header__nav-item user">
                  <Link
                    className="header__nav-link header__nav-link--profile"
                    to={isAuthorized ? AppRoute.Favorites : AppRoute.Login}
                  >
                    <div className="header__avatar-wrapper user__avatar-wrapper" />
                    {isAuthorized ? (
                      <>
                        <span className="header__user-name user__name">{email ?? 'Favorites'}</span>
                        <span className="header__favorite-count" data-testid="favorites-count">{favoritesCount}</span>
                      </>
                    ) : (
                      <span className="header__login">Sign in</span>
                    )}
                  </Link>
                </li>
                {isAuthorized && (
                  <li className="header__nav-item">
                    <button
                      className="header__nav-link button"
                      type="button"
                      onClick={handleSignOut}
                      disabled={isSigningOut}
                    >
                      <span className="header__signout">Sign out</span>
                    </button>
                  </li>
                )}
              </ul>
              {isAuthorized && hasSignOutError && (
                <p role="alert">Could not sign out. Please try again</p>
              )}
            </nav>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
