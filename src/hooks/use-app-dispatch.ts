import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../types/app-state';

export const useAppDispatch = () => useDispatch<AppDispatch>();
