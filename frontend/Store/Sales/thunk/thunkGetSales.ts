import { createAsyncThunk } from "@reduxjs/toolkit";

const BASE = "http://localhost:5000/api/sales";

// ── Types ────────────────────────────────────────────────────────────────────

export interface SaleItem {
    productId: string;
    name: string;
    quantity: number;
    salePrice: number;
    wholesalePrice: number;
    totalItemPrice: number;
}

export interface SalesInvoice {
    _id: string;
    invoiceNumber: string;
    items: SaleItem[];
    totalAmount: number;
    totalCost: number;
    netProfit: number;
    paymentMethod: string;
    createdAt: string;
    updatedAt: string;
}

export interface CartItem {
    productId: string;
    name: string;
    quantity: number;
    salePrice: number;
}

export interface CheckoutPayload {
    items: CartItem[];
    paymentMethod?: string;
}

// ── Thunks ───────────────────────────────────────────────────────────────────

export const fetchAllSalesInvoices = createAsyncThunk<SalesInvoice[]>(
    "sales/fetchAll",
    async (_, { rejectWithValue }) => {
        const res = await fetch(BASE);
        if (!res.ok) return rejectWithValue("فشل جلب الفواتير");
        return res.json();
    }
);

export const checkoutInvoice = createAsyncThunk<SalesInvoice, CheckoutPayload>(
    "sales/checkout",
    async (payload, { rejectWithValue }) => {
        const res = await fetch(`${BASE}/checkout`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!res.ok) return rejectWithValue(json.message);
        return json.invoice;
    }
);