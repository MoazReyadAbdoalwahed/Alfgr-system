import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { SalesInvoice, CartItem } from "./thunk/thunkGetSales";
import { checkoutInvoice, fetchAllSalesInvoices } from "./thunk/thunkGetSales";

interface SalesState {
    invoices: SalesInvoice[];
    // Local cart — managed on the frontend before checkout
    cart: CartItem[];
    lastInvoice: SalesInvoice | null;
    loading: boolean;
    error: string | null;
}

const initialState: SalesState = {
    invoices: [],
    cart: [],
    lastInvoice: null,
    loading: false,
    error: null,
};

const salesSlice = createSlice({
    name: "sales",
    initialState,
    reducers: {
        // ── Cart management ──────────────────────────────────────────────
        addToCart(state, action: PayloadAction<CartItem>) {
            const existing = state.cart.find(
                (i) => i.productId === action.payload.productId
            );
            if (existing) {
                existing.quantity += action.payload.quantity;
            } else {
                state.cart.push(action.payload);
            }
        },
        removeFromCart(state, action: PayloadAction<string>) {
            state.cart = state.cart.filter((i) => i.productId !== action.payload);
        },
        updateCartQuantity(
            state,
            action: PayloadAction<{ productId: string; quantity: number }>
        ) {
            const item = state.cart.find(
                (i) => i.productId === action.payload.productId
            );
            if (item) item.quantity = action.payload.quantity;
        },
        clearCart(state) {
            state.cart = [];
        },
        clearError(state) {
            state.error = null;
        },
        clearLastInvoice(state) {
            state.lastInvoice = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchAllSalesInvoices.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchAllSalesInvoices.fulfilled, (state, action) => {
                state.loading = false;
                state.invoices = action.payload;
            })
            .addCase(fetchAllSalesInvoices.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            });

        builder
            .addCase(checkoutInvoice.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(checkoutInvoice.fulfilled, (state, action) => {
                state.loading = false;
                state.invoices.unshift(action.payload);
                state.lastInvoice = action.payload;
                state.cart = []; // clear cart after successful checkout
            })
            .addCase(checkoutInvoice.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            });
    },
});

export const {
    addToCart,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    clearError,
    clearLastInvoice,
} = salesSlice.actions;

export default salesSlice.reducer;