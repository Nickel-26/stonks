import { GET_ALL_HISTORY, HISTORY_ERROR_OCCURRED } from "../constants/actions";
import * as api from '../api/index';

export const getHistory = () => async (dispatch) => {
  try {
    const { data } = await api.fetchHistory();
    dispatch({ type: GET_ALL_HISTORY, payload: data });
  } catch (error) {
    dispatch({ type: HISTORY_ERROR_OCCURRED, payload: error?.response?.data?.message || 'Failed to fetch history' });
  }
}
