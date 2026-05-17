// Async thunks (API calls)
export {
    fetchAllProducts,
    fetchProductById,
    addProduct,
    updateProduct,
    deleteProduct,
} from "./thunk/thunkGetProducts";

// Sync slice actions
export { clearSelectedProduct, clearError } from "./ProductSlice";