import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthorizationStatus } from '../../../../enums/authorization-status';
import type { AppRoute } from '../../../../enums/app-route';
import { useAppSelector } from '../../../../hooks/use-app-selector';
import { getAuthorizationStatus } from '../../../../store/user/selectors';
import Loader from '../../../loader/loader';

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
