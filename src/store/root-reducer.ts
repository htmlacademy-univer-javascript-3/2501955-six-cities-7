import { combineReducers } from '@reduxjs/toolkit';
import { app } from './app/app';
import { currentOffer } from './current-offer/current-offer';
import { favorites } from './favorites/favorites';
import { offers } from './offers/offers';
import { user } from './user/user';

export const rootReducer = combineReducers({
  app: app.reducer,
  currentOffer: currentOffer.reducer,
  favorites: favorites.reducer,
  offers: offers.reducer,
  user: user.reducer,
});
