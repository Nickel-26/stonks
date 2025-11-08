import { GET_ALL_RULES, ADD_RULE, REMOVE_RULE, RULE_ERROR_OCCURRED } from "../constants/actions";
import * as api from '../api/index';

export const getRules = () => async (dispatch) => {
  try {
    const { data } = await api.fetchRules();
    dispatch({ type: GET_ALL_RULES, payload: data });
  } catch (error) {
    dispatch({ type: RULE_ERROR_OCCURRED, payload: error?.response?.data?.message || 'Failed to fetch rules' });
  }
}

export const addRule = (formInput) => async (dispatch) => {
  try {
    const { data } = await api.createRule(formInput);
    dispatch({ type: ADD_RULE, payload: data });
  } catch (error) {
    dispatch({ type: RULE_ERROR_OCCURRED, payload: error?.response?.data?.message || 'Failed to create rule' });
  }
}

export const removeRule = (id) => async (dispatch) => {
  try {
    await api.deleteRule(id);
    dispatch({ type: REMOVE_RULE, payload: id });
  } catch (error) {
    dispatch({ type: RULE_ERROR_OCCURRED, payload: error?.response?.data?.message || 'Failed to delete rule' });
  }
}
