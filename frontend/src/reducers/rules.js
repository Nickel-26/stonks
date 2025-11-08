import { GET_ALL_RULES, ADD_RULE, REMOVE_RULE, RULE_ERROR_OCCURRED } from "../constants/actions";

export const rulesReducer = (rules = [], action) => {
  switch (action.type) {
    case GET_ALL_RULES:
      return action.payload;
    case ADD_RULE:
      return [action.payload, ...rules];
    case REMOVE_RULE:
      return rules.filter(r => r._id !== action.payload);
    default:
      return rules;
  }
}

export const rulesErrorsReducer = (error = "", action) => {
  switch (action.type) {
    case RULE_ERROR_OCCURRED:
      return action.payload;
    default:
      return error;
  }
}
