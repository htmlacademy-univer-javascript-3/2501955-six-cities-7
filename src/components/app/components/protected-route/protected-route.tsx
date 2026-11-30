import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import type { AuthorizationStatus } from '../../../../enums/authorization-status';
import type { AppRoute } from '../../../../enums/app-route';
import { useAppSelector } from '../../../../hooks/use-app-selector';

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
  const authorizationStatus: AuthorizationStatus = useAppSelector((state) => state.authorizationStatus);

  return restrictedFor === authorizationStatus ? (
    <Navigate to={redirectTo} />
  ) : (
    children
  );
}

export default ProtectedRoute;
