import { createSlice } from "@reduxjs/toolkit";
import type { DashboardSummary, LowStockProduct } from "./thunk/Dashboardthunk";
import { fetchDashboardStats } from "./thunk/Dashboardthunk";

interface DashboardState {
    summary: DashboardSummary | null;
    lowStockWarnings: LowStockProduct[];
    loading: boolean;
    error: string | null;
}

const initialState: DashboardState = {
    summary: null,
    lowStockWarnings: [],
    loading: false,
    error: null,
};

const dashboardSlice = createSlice({
    name: "dashboard",
    initialState,
    reducers: {
        clearError(state) {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchDashboardStats.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchDashboardStats.fulfilled, (state, action) => {
                state.loading = false;
                state.summary = action.payload.summary;
                state.lowStockWarnings = action.payload.lowStockWarnings;
            })
            .addCase(fetchDashboardStats.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            });
    },
});

export const { clearError } = dashboardSlice.actions;
export default dashboardSlice.reducer;