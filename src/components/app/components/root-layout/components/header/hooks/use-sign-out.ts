import { useState } from 'react';
import { RequestStatus } from '@six-cities/enums/request-status';
import { useAppDispatch } from '@six-cities/hooks/use-app-dispatch';
import { logout } from '@six-cities/store/user/api-actions';
import type { AppDispatch } from '@six-cities/types/app-state';

type SignOutState = {
  isSigningOut: boolean;
  hasSignOutError: boolean;
  handleSignOut: () => void;
};

export function useSignOut(): SignOutState {
  const dispatch: AppDispatch = useAppDispatch();
  const [logoutStatus, setLogoutStatus] = useState<RequestStatus>(RequestStatus.Idle);
  const isSigningOut: boolean = logoutStatus === RequestStatus.Pending;
  const hasSignOutError: boolean = logoutStatus === RequestStatus.Failed;

  const handleSignOut = (): void => {
    if (isSigningOut) {
      return;
    }

    setLogoutStatus(RequestStatus.Pending);
    void dispatch(logout()).then((result) => {
      setLogoutStatus(logout.rejected.match(result) ? RequestStatus.Failed : RequestStatus.Idle);
    });
  };

  return { isSigningOut, hasSignOutError, handleSignOut };
}
