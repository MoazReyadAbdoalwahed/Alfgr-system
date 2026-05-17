import type { RootState } from "../Store";

export const selectAllPurchaseInvoices = (state: RootState) =>
    state.purchases.purchaseInvoices;

export const selectLastPurchaseInvoice = (state: RootState) =>
    state.purchases.lastInvoice;

export const selectPurchasesLoading = (state: RootState) =>
    state.purchases.loading;

export const selectPurchasesError = (state: RootState) =>
    state.purchases.error;

// Total amount paid to suppliers across all purchase invoices
export const selectTotalAmountPaidToSuppliers = (state: RootState) =>
    state.purchases.purchaseInvoices.reduce(
        (sum, inv) => sum + inv.totalInvoiceAmount,
        0
    );

export const selectPurchasesCount = (state: RootState) =>
    state.purchases.purchaseInvoices.length;

// Get all invoices from a specific supplier
export const selectInvoicesBySupplier =
    (supplierName: string) => (state: RootState) =>
        state.purchases.purchaseInvoices.filter(
            (inv) => inv.supplierName === supplierName
        );