import { createAsyncThunk } from "@reduxjs/toolkit";

const BASE = "http://localhost:5000/api/dashboard";

// ── Types ────────────────────────────────────────────────────────────────────

export interface DashboardSummary {
    totalSales: number;
    totalProfit: number;
    totalPurchases: number;
    salesCount: number;
    purchasesCount: number;
    totalProductsCount: number;
    totalStockPieces: number;
}

export interface LowStockProduct {
    _id: string;
    name: string;
    stock: number;
    sku?: string;
    category: string;
}

export interface DashboardStats {
    summary: DashboardSummary;
    lowStockWarnings: LowStockProduct[];
}

// ── Thunks ───────────────────────────────────────────────────────────────────

export const fetchDashboardStats = createAsyncThunk<DashboardStats>(
    "dashboard/fetchStats",
    async (_, { rejectWithValue }) => {
        const res = await fetch(`${BASE}/stats`);
        if (!res.ok) return rejectWithValue("فشل تحميل بيانات لوحة التحكم");
        return res.json();
    }
);