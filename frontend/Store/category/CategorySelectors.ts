import { RootState } from "../../Store/Store";

export const selectAllCategories = (state: RootState) => state.categories.categories;
export const selectCategoriesLoading = (state: RootState) => state.categories.loading;
export const selectCategoriesError = (state: RootState) => state.categories.error;

export const selectCategoryById = (id: string) => (state: RootState) =>
    state.categories.categories.find(cat => cat._id === id);

export const selectCategoryByName = (name: string) => (state: RootState) =>
    state.categories.categories.find(cat => cat.name === name);
