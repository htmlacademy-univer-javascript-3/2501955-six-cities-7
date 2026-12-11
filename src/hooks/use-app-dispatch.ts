import { useDispatch } from 'react-redux';
import type { AppDispatch } from '@six-cities/types/app-state';

export const useAppDispatch = () => useDispatch<AppDispatch>();
