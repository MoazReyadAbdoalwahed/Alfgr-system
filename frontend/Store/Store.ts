import { configureStore } from "@reduxjs/toolkit";
import productsReducer from "./product/ProductSlice";
import categoriesReducer from "./category/CategorySlice";
import salesReducer from "./Sales/Salesslice";
import purchasesReducer from "./purchases/Purchasesslice";
import dashboardReducer from "./dashboard/Dashboardslice";

export const store = configureStore({
    reducer: {
        products: productsReducer,
        categories: categoriesReducer,
        sales: salesReducer,
        purchases: purchasesReducer,
        dashboard: dashboardReducer,
    },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;