import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthorizationStatus } from '@six-cities/enums/authorization-status';
import type { AppRoute } from '@six-cities/enums/app-route';
import { useAppSelector } from '@six-cities/hooks/use-app-selector';
import { getAuthorizationStatus } from '@six-cities/store/user/selectors';
import Loader from '@six-cities/components/loader/loader';

type ProtectedRouteProps = {
  restrictedFor: AuthorizationStatus;
  redirectTo: AppRoute;
  children: ReactNode;
};

function ProtectedRoute({
  restrictedFor,
  redirectTo,
  children,
}: ProtectedRouteProps): ReactNode {
  const authorizationStatus: AuthorizationStatus = useAppSelector(getAuthorizationStatus);

  if (authorizationStatus === AuthorizationStatus.Unknown) {
    return (
      <main className="page__main container">
        <Loader label="Checking your session..." />
      </main>
    );
  }

  return restrictedFor === authorizationStatus ? (
    <Navigate to={redirectTo} replace />
  ) : (
    children
  );
}

export default ProtectedRoute;
