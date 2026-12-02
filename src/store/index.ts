import { configureStore } from '@reduxjs/toolkit';
import createSagaMiddleware from 'redux-saga';
import { type TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import tablesReducer from './tablesSlice';
import { rootSaga } from './sagas';
import type { Api } from '../api/mockApi';

export const makeStore = (api?: Api) => {
  const sagaMiddleware = createSagaMiddleware();
  const store = configureStore({
    reducer: { tables: tablesReducer },
    middleware: (getDefault) => getDefault({ thunk: false }).concat(sagaMiddleware),
  });
  sagaMiddleware.run(rootSaga, api);
  return store;
};

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];

export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
