import { GET_ALL_HISTORY, HISTORY_ERROR_OCCURRED } from "../constants/actions";

export const historyReducer = (items = [], action) => {
  switch (action.type) {
    case GET_ALL_HISTORY:
      return action.payload;
    default:
      return items;
  }
}

export const historyErrorsReducer = (error = "", action) => {
  switch (action.type) {
    case HISTORY_ERROR_OCCURRED:
      return action.payload;
    default:
      return error;
  }
}
