import { combineReducers } from 'redux';
import stocksReducer from './stocks';
import authReducer from './auth';
import purchasedReducer from './purchased';
import transactionsReducer from './transactions';
import logsReducer from './logs';
import { authErrorsReducer, marketErrorsReducer, purchasedErrorsReducer, userErrorsReducer, transactionErrorsReducer, logsErrorsReducer } from './error';
import { rulesReducer, rulesErrorsReducer } from './rules';
import { historyReducer, historyErrorsReducer } from './history';
import { LOGOUT } from '../constants/actions';

const appReducer = combineReducers({ 
  stocksReducer, 
  authReducer, 
  purchasedReducer,
  transactionsReducer,
  logsReducer, 
  rulesReducer,
  historyReducer,
  authErrorsReducer, 
  marketErrorsReducer,
  purchasedErrorsReducer,
  userErrorsReducer,
  transactionErrorsReducer,
  logsErrorsReducer,
  rulesErrorsReducer,
  historyErrorsReducer
});

export const reducer = (state, action) => {
  if (action.type === LOGOUT) {
    return appReducer(undefined, action)
  }
  return appReducer(state, action)
}
