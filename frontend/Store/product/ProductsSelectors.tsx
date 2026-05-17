import type { RootState } from "../Store";

export const selectAllProducts = (state: RootState) =>
    state.products.products;

export const selectSelectedProduct = (state: RootState) =>
    state.products.selectedProduct;

export const selectProductsLoading = (state: RootState) =>
    state.products.loading;

export const selectProductsError = (state: RootState) =>
    state.products.error;

// Products with stock below 5 — mirrors the backend low-stock threshold
export const selectLowStockProducts = (state: RootState) =>
    state.products.products.filter((p) => p.stock < 5);

// Products with zero stock
export const selectOutOfStockProducts = (state: RootState) =>
    state.products.products.filter((p) => p.stock === 0);

// Find a single product by id without a network call
export const selectProductById =
    (id: string) => (state: RootState) =>
        state.products.products.find((p) => p._id === id) ?? null;

// Find a product by barcode (sku)
export const selectProductBySku =
    (sku: string) => (state: RootState) =>
        state.products.products.find((p) => p.sku === sku) ?? null;

// Total count of distinct product types
export const selectTotalProductsCount = (state: RootState) =>
    state.products.products.length;

// Total pieces across all products in the store
export const selectTotalStockPieces = (state: RootState) =>
    state.products.products.reduce((sum, p) => sum + p.stock, 0);