import { createSlice } from "@reduxjs/toolkit";
import type { Product } from "./thunk/thunkGetProducts";
import {
    fetchAllProducts,
    fetchProductById,
    addProduct,
    updateProduct,
    deleteProduct,
} from "./thunk/thunkGetProducts";

// 1. استيراد الـ thunk الخاص بعملية الفاتورة للاستماع إليه
import { checkoutInvoice } from "../../Store/Sales"; // تأكد من صحة هذا المسار حسب هيكلة ملفاتك

interface ProductsState {
    products: Product[];
    selectedProduct: Product | null;
    loading: boolean;
    error: string | null;
}

const initialState: ProductsState = {
    products: [],
    selectedProduct: null,
    loading: false,
    error: null,
};

const productsSlice = createSlice({
    name: "products",
    initialState,
    reducers: {
        clearSelectedProduct(state) {
            state.selectedProduct = null;
        },
        clearError(state) {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        // fetchAll
        builder
            .addCase(fetchAllProducts.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchAllProducts.fulfilled, (state, action) => {
                state.loading = false;
                state.products = action.payload;
            })
            .addCase(fetchAllProducts.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            });

        // fetchById
        builder
            .addCase(fetchProductById.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchProductById.fulfilled, (state, action) => {
                state.loading = false;
                state.selectedProduct = action.payload;
            })
            .addCase(fetchProductById.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            });

        // add
        builder
            .addCase(addProduct.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(addProduct.fulfilled, (state, action) => {
                state.loading = false;
                state.products.unshift(action.payload);
            })
            .addCase(addProduct.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            });

        // update
        builder
            .addCase(updateProduct.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updateProduct.fulfilled, (state, action) => {
                state.loading = false;
                const idx = state.products.findIndex(
                    (p) => p._id === action.payload._id
                );
                if (idx !== -1) state.products[idx] = action.payload;
            })
            .addCase(updateProduct.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            });

        // delete
        builder
            .addCase(deleteProduct.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(deleteProduct.fulfilled, (state, action) => {
                state.loading = false;
                state.products = state.products.filter((p) => p._id !== action.payload);
            })
            .addCase(deleteProduct.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            });

        // 2. تحديث المخزون فورياً عند إتمام المبيعات بنجاح
        builder.addCase(checkoutInvoice.fulfilled, (state, action) => {
            // الوصول إلى المنتجات التي تم إرسالها في الطلب (الـ Arguments)
            const soldItems = action.meta.arg.items;

            if (soldItems && Array.isArray(soldItems)) {
                soldItems.forEach((soldItem: any) => {
                    // البحث عن المنتج المطابق داخل الـ state المحلي للمنتجات
                    const product = state.products.find((p) => p._id === soldItem.productId);

                    if (product) {
                        // إنقاص الكمية المباعة من رصيد المخزن الحالي مباشرة
                        // نستخدم Math.max لضمان عدم نزول المخزن تحت الصفر في الواجهة احتياطياً
                        product.stock = Math.max(0, product.stock - soldItem.quantity);
                    }
                });
            }
        });
    },
});

export const { clearSelectedProduct, clearError } = productsSlice.actions;
export default productsSlice.reducer;