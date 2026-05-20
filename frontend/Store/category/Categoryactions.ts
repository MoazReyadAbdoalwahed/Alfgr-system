// Async thunks (API calls)
export {
    fetchAllCategories,
    addCategory,
    updateCategory,
    deleteCategory,
} from "./thunk/thunkGetCategories";

// Sync slice actions
export { clearError } from "./CategorySlice";
