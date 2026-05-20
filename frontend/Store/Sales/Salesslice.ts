import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { SalesInvoice, CartItem } from "./thunk/thunkGetSales";
// تم إضافة الـ Thunk الخاص بالمرتجع هنا في الاستيراد
import { checkoutInvoice, fetchAllSalesInvoices, submitReturnInvoice } from "./thunk/thunkGetSales";

// الـ Interface للـ CartItem محلياً ليشمل سياسة التسعير التفاعلية للمبيعات
export interface EnhancedCartItem extends CartItem {
    wholesalePrice: number;
    activePrice: number;
    priceType: "sale" | "wholesale" | "custom";
}

// الـ Interface المخصص لعناصر المرتجع
export interface ReturnItem {
    productId: string;
    name: string;
    quantity: number;
    salePrice: number;
    wholesalePrice: number;
    activePrice: number;
    priceType: "sale" | "wholesale" | "custom";
}

interface SalesState {
    invoices: SalesInvoice[];
    cart: EnhancedCartItem[];
    lastInvoice: SalesInvoice | null;
    // ── حقول المرتجعات الجديدة ──────────────────────────────────────────────────
    returnCart: ReturnItem[];
    returnTotal: number;
    // ───────────────────────────────────────────────────────────────────────────
    loading: boolean;
    error: string | null;
}

const initialState: SalesState = {
    invoices: [],
    cart: [],
    lastInvoice: null,
    returnCart: [], // سلة المرتجعات تبدأ فارغة
    returnTotal: 0, // إجمالي حساب المرتجعات يبدأ بـ 0
    loading: false,
    error: null,
};

const salesSlice = createSlice({
    name: "sales",
    initialState,
    reducers: {
        // ── إدارة سلة المبيعات (Cart Management) ──────────────────────────────────────────────
        addToCart(state, action: PayloadAction<any>) {
            const existing = state.cart.find(
                (i) => i.productId === action.payload.productId
            );
            if (existing) {
                existing.quantity += action.payload.quantity;
            } else {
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
                item.quantity = action.payload.quantity < 1 ? 1 : action.payload.quantity;
            }
        },
        updateCartItemPriceType(
            state,
            action: PayloadAction<{ productId: string; priceType: "sale" | "wholesale" | "custom" }>
        ) {
            const item = state.cart.find(
                (i) => i.productId === action.payload.productId
            );
            if (item) {
                item.priceType = action.payload.priceType;
                if (action.payload.priceType === "wholesale") {
                    item.activePrice = item.wholesalePrice;
                } else if (action.payload.priceType === "sale") {
                    item.activePrice = item.salePrice;
                }
            }
        },
        updateCartItemCustomPrice(
            state,
            action: PayloadAction<{ productId: string; customPrice: number }>
        ) {
            const item = state.cart.find(
                (i) => i.productId === action.payload.productId
            );
            if (item) {
                item.activePrice = action.payload.customPrice;
                if (action.payload.customPrice > 0) {
                    item.priceType = "custom";
                }
            }
        },
        clearCart(state) {
            state.cart = [];
        },

        // ── إدارة سلة المرتجعات (Returns Management) ──────────────────────────────────────────
        addToReturnCart(
            state,
            action: PayloadAction<{ productId: string; name: string; salePrice: number; wholesalePrice?: number; quantity?: number }>
        ) {
            const existing = state.returnCart.find(
                (i) => i.productId === action.payload.productId
            );
            if (existing) {
                existing.quantity += action.payload.quantity || 1;
            } else {
                state.returnCart.push({
                    productId: action.payload.productId,
                    name: action.payload.name,
                    quantity: action.payload.quantity || 1,
                    salePrice: action.payload.salePrice,
                    wholesalePrice: action.payload.wholesalePrice || action.payload.salePrice,
                    activePrice: action.payload.salePrice,
                    priceType: "sale"
                });
            }
            state.returnTotal = state.returnCart.reduce((acc, item) => acc + (item.activePrice * item.quantity), 0);
        },
        updateReturnQuantity(
            state,
            action: PayloadAction<{ productId: string; quantity: number }>
        ) {
            const item = state.returnCart.find(
                (i) => i.productId === action.payload.productId
            );
            if (item) {
                item.quantity = action.payload.quantity < 1 ? 1 : action.payload.quantity;
            }
            state.returnTotal = state.returnCart.reduce((acc, item) => acc + (item.activePrice * item.quantity), 0);
        },
        removeFromReturnCart(state, action: PayloadAction<string>) {
            state.returnCart = state.returnCart.filter((i) => i.productId !== action.payload);
            state.returnTotal = state.returnCart.reduce((acc, item) => acc + (item.activePrice * item.quantity), 0);
        },
        updateReturnPriceType(
            state,
            action: PayloadAction<{ productId: string; priceType: "sale" | "wholesale" | "custom" }>
        ) {
            const item = state.returnCart.find(
                (i) => i.productId === action.payload.productId
            );
            if (item) {
                item.priceType = action.payload.priceType;
                if (action.payload.priceType === "wholesale") {
                    item.activePrice = item.wholesalePrice;
                } else if (action.payload.priceType === "sale") {
                    item.activePrice = item.salePrice;
                }
            }
            state.returnTotal = state.returnCart.reduce((acc, item) => acc + (item.activePrice * item.quantity), 0);
        },
        updateReturnCustomPrice(
            state,
            action: PayloadAction<{ productId: string; customPrice: number }>
        ) {
            const item = state.returnCart.find(
                (i) => i.productId === action.payload.productId
            );
            if (item) {
                item.activePrice = action.payload.customPrice;
                if (action.payload.customPrice > 0) {
                    item.priceType = "custom";
                }
            }
            state.returnTotal = state.returnCart.reduce((acc, item) => acc + (item.activePrice * item.quantity), 0);
        },
        clearReturnCart(state) {
            state.returnCart = [];
            state.returnTotal = 0;
        },

        // ── أدوات عامة (General Utilities) ────────────────────────────────────────────────────
        clearError(state) {
            state.error = null;
        },
        clearLastInvoice(state) {
            state.lastInvoice = null;
        },
    },
    extraReducers: (builder) => {
        // 1. جلب الفواتير للتقارير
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

        // 2. إتمام عملية البيع
        builder
            .addCase(checkoutInvoice.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(checkoutInvoice.fulfilled, (state, action) => {
                state.loading = false;
                state.invoices.unshift(action.payload);
                state.lastInvoice = action.payload;
                state.cart = [];
            })
            .addCase(checkoutInvoice.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            });

        // 3. معالجة وحفظ المرتجعات بالـ Backend وعمل Reset للسلة ↩️
        builder
            .addCase(submitReturnInvoice.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(submitReturnInvoice.fulfilled, (state, action) => {
                state.loading = false;
                // إضافة فاتورة المرتجع الجديدة في أول المصفوفة لعرضها فوراً بالتقارير
                state.invoices.unshift(action.payload);
                state.returnCart = []; // تصفير سلة المرتجعات بعد نجاح الإرسال للـ Database
                state.returnTotal = 0; // تصفير الإجمالي المالي المسترد
            })
            .addCase(submitReturnInvoice.rejected, (state, action) => {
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
    addToReturnCart,
    updateReturnQuantity,
    removeFromReturnCart,
    updateReturnPriceType,
    updateReturnCustomPrice,
    clearReturnCart,
    clearError,
    clearLastInvoice,
} = salesSlice.actions;

export default salesSlice.reducer;