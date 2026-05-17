import { createSlice } from "@reduxjs/toolkit";
import type { PurchaseInvoice } from "./thunk/Purchasesthunk";
import { addPurchaseInvoice, fetchAllPurchases } from "./thunk/Purchasesthunk";

interface PurchasesState {
    purchaseInvoices: PurchaseInvoice[];
    lastInvoice: PurchaseInvoice | null;
    loading: boolean;
    error: string | null;
}

const initialState: PurchasesState = {
    purchaseInvoices: [],
    lastInvoice: null,
    loading: false,
    error: null,
};

const purchasesSlice = createSlice({
    name: "purchases",
    initialState,
    reducers: {
        clearError(state) {
            state.error = null;
        },
        clearLastInvoice(state) {
            state.lastInvoice = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchAllPurchases.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchAllPurchases.fulfilled, (state, action) => {
                state.loading = false;
                state.purchaseInvoices = action.payload;
            })
            .addCase(fetchAllPurchases.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            });

        builder
            .addCase(addPurchaseInvoice.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(addPurchaseInvoice.fulfilled, (state, action) => {
                state.loading = false;
                state.purchaseInvoices.unshift(action.payload);
                state.lastInvoice = action.payload;
            })
            .addCase(addPurchaseInvoice.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            });
    },
});

export const { clearError, clearLastInvoice } = purchasesSlice.actions;
export default purchasesSlice.reducer;