import type { RootState } from "../Store";

export const selectDashboardSummary = (state: RootState) =>
    state.dashboard.summary;

export const selectLowStockWarnings = (state: RootState) =>
    state.dashboard.lowStockWarnings;

export const selectDashboardLoading = (state: RootState) =>
    state.dashboard.loading;

export const selectDashboardError = (state: RootState) =>
    state.dashboard.error;

// Convenience getters — return 0 safely when summary hasn't loaded yet
export const selectTotalSales = (state: RootState) =>
    state.dashboard.summary?.totalSales ?? 0;

export const selectTotalProfit = (state: RootState) =>
    state.dashboard.summary?.totalProfit ?? 0;

export const selectTotalPurchases = (state: RootState) =>
    state.dashboard.summary?.totalPurchases ?? 0;

export const selectSalesCount = (state: RootState) =>
    state.dashboard.summary?.salesCount ?? 0;

export const selectPurchasesCount = (state: RootState) =>
    state.dashboard.summary?.purchasesCount ?? 0;

export const selectTotalProductsCount = (state: RootState) =>
    state.dashboard.summary?.totalProductsCount ?? 0;

export const selectTotalStockPieces = (state: RootState) =>
    state.dashboard.summary?.totalStockPieces ?? 0;

export const selectLowStockCount = (state: RootState) =>
    state.dashboard.lowStockWarnings.length;