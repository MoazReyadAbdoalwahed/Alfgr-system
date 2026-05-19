import type { RootState } from "../Store";

export const selectAllSalesInvoices = (state: RootState) =>
    state.sales.invoices;

export const selectLastInvoice = (state: RootState) =>
    state.sales.lastInvoice;

export const selectSalesLoading = (state: RootState) =>
    state.sales.loading;

export const selectSalesError = (state: RootState) =>
    state.sales.error;

// ── Cart selectors ────────────────────────────────────────────────────────────

export const selectCart = (state: RootState) => state.sales.cart;

export const selectCartItemCount = (state: RootState) =>
    state.sales.cart.reduce((sum, i) => sum + i.quantity, 0);

export const selectCartTotal = (state: RootState) =>
    state.sales.cart.reduce((sum, i) => sum + i.activePrice * i.quantity, 0);

export const selectIsCartEmpty = (state: RootState) =>
    state.sales.cart.length === 0;

// ── Invoice aggregates ───────────────────────────────────────────────────────

export const selectTotalSalesRevenue = (state: RootState) =>
    state.sales.invoices.reduce((sum, inv) => sum + inv.totalAmount, 0);

export const selectTotalSalesProfit = (state: RootState) =>
    state.sales.invoices.reduce((sum, inv) => sum + inv.netProfit, 0);

export const selectSalesCount = (state: RootState) =>
    state.sales.invoices.length;