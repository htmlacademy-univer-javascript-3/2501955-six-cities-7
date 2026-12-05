import { useState, type ReactElement } from 'react';
import { Link } from 'react-router-dom';
import { AppRoute } from '../../../../../../enums/app-route';
import { AuthorizationStatus } from '../../../../../../enums/authorization-status';
import { RequestStatus } from '../../../../../../enums/request-status';
import { useAppDispatch } from '../../../../../../hooks/use-app-dispatch';
import { useAppSelector } from '../../../../../../hooks/use-app-selector';
import { getFavoritesCount } from '../../../../../../store/favorites/selectors';
import { logout } from '../../../../../../store/user/api-actions';
import { getUser } from '../../../../../../store/user/selectors';
import type { AppDispatch } from '../../../../../../types/app-state';
import type { UserState } from '../../../../../../types/user-state';
import Logo from '../../../../../logo/logo';

type HeaderProps = {
  isMainPage: boolean;
  isLoginPage: boolean;
};

function Header({
  isMainPage,
  isLoginPage,
}: HeaderProps): ReactElement {
  const dispatch: AppDispatch = useAppDispatch();
  const favoritesCount: number = useAppSelector(getFavoritesCount);
  const { authorizationStatus, email }: UserState = useAppSelector(getUser);
  const isAuthorized: boolean = authorizationStatus === AuthorizationStatus.Auth;
  const shouldShowNavigation: boolean = !isLoginPage && authorizationStatus !== AuthorizationStatus.Unknown;
  const [logoutStatus, setLogoutStatus] = useState<RequestStatus>(RequestStatus.Idle);
  const isSigningOut: boolean = logoutStatus === RequestStatus.Pending;

  const handleSignOut = (): void => {
    if (isSigningOut) {
      return;
    }

    setLogoutStatus(RequestStatus.Pending);
    void dispatch(logout()).then((result) => {
      setLogoutStatus(logout.rejected.match(result) ? RequestStatus.Failed : RequestStatus.Idle);
    });
  };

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
                        <span className="header__favorite-count">{favoritesCount}</span>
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
              {isAuthorized && logoutStatus === RequestStatus.Failed && (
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
