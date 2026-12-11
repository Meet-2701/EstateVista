import { combineReducers, configureStore } from '@reduxjs/toolkit';
import userReducer from './user/userSlice';
import { persistReducer, persistStore } from 'redux-persist';
import storage from 'redux-persist/lib/storage';

const userPersistConfig = {
  key: 'user',
  storage,
  whitelist: ['currentUser'],
};

const rootReducer = combineReducers({
  user: persistReducer(userPersistConfig, userReducer),
});

const persistConfig = {
  key: 'root',
  storage,
  version: 2,
  whitelist: [],
  migrate: async (state) => {
    if (!state) return state;
    const prevUser = state.user?.currentUser;
    return {
      ...state,
      user: {
        currentUser: prevUser && prevUser._id ? prevUser : null,
        error: null,
        loading: false,
      },
    };
  },
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export const persistor = persistStore(store);
