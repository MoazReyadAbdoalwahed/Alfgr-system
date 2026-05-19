import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { SalesInvoice, CartItem } from "./thunk/thunkGetSales";
import { checkoutInvoice, fetchAllSalesInvoices } from "./thunk/thunkGetSales";

// الـ Interface للـ CartItem محلياً ليشمل سياسة التسعير التفاعلية
export interface EnhancedCartItem extends CartItem {
    wholesalePrice: number;
    activePrice: number;
    priceType: "sale" | "wholesale" | "custom";
}

interface SalesState {
    invoices: SalesInvoice[];
    cart: EnhancedCartItem[];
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
        // ── إدارة السلة (Cart Management) ──────────────────────────────────────────────
        addToCart(state, action: PayloadAction<any>) {
            const existing = state.cart.find(
                (i) => i.productId === action.payload.productId
            );
            if (existing) {
                existing.quantity += action.payload.quantity;
            } else {
                // عند إضافة منتج لأول مرة، يكون السعر النشط الافتراضي هو قطاعي (salePrice)
                state.cart.push({
                    productId: action.payload.productId,
                    name: action.payload.name,
                    quantity: action.payload.quantity || 1,
                    salePrice: action.payload.salePrice,
                    wholesalePrice: action.payload.wholesalePrice || action.payload.salePrice,
                    activePrice: action.payload.salePrice,
                    priceType: "sale"
                });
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
            if (item) {
                // منع نقصان الكمية عن قطعة واحدة
                item.quantity = action.payload.quantity < 1 ? 1 : action.payload.quantity;
            }
        },
        // تبديل نوع السعر (قطاعي / جملة) وتحديث الـ activePrice فوراً
        updateCartItemPriceType(
            state,
            action: PayloadAction<{ productId: string; priceType: "sale" | "wholesale" | "custom" }>
        ) {
            const item = state.cart.find(
                (i) => i.productId === action.payload.productId
            );
            if (item) {
                item.priceType = action.payload.priceType;
                // تبديل السعر الحقيقي النشط بناءً على الاختيار
                if (action.payload.priceType === "wholesale") {
                    item.activePrice = item.wholesalePrice;
                } else if (action.payload.priceType === "sale") {
                    item.activePrice = item.salePrice;
                }
                // إذا كان custom، نحافظ على activePrice الحالي
            }
        },
        // تحديث السعر المخصص وتعيين priceType إلى custom
        updateCartItemCustomPrice(
            state,
            action: PayloadAction<{ productId: string; customPrice: number }>
        ) {
            const item = state.cart.find(
                (i) => i.productId === action.payload.productId
            );
            if (item) {
                // تحديث activePrice لأي قيمة (بما فيها 0 للسماح بمسح الحقل)
                item.activePrice = action.payload.customPrice;
                if (action.payload.customPrice > 0) {
                    item.priceType = "custom";
                }
                // عند 0 نحافظ على priceType الحالي
            }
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
                state.cart = []; // مسح السلة بعد نجاح حفظ الفاتورة بالخلفية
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
    updateCartItemPriceType,
    updateCartItemCustomPrice,
    clearCart,
    clearError,
    clearLastInvoice,
} = salesSlice.actions;

export default salesSlice.reducer;