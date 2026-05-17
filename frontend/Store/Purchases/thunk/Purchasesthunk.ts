import { createAsyncThunk } from "@reduxjs/toolkit";

const BASE = "http://localhost:5000/api/purchase";

// ── Types ────────────────────────────────────────────────────────────────────

export interface PurchaseItem {
    productId: string;
    name: string;
    barcode?: string;
    quantityReceived: number;
    purchasePrice: number;
    suggestedSalePrice?: number;
    suggestedWholesalePrice?: number;
}

export interface PurchaseInvoice {
    _id: string;
    purchaseInvoiceNumber: string;
    supplierName: string;
    receivedDate: string;
    items: PurchaseItem[];
    totalInvoiceAmount: number;
    createdAt: string;
    updatedAt: string;
}

export interface PurchaseInvoiceInput {
    purchaseInvoiceNumber: string;
    supplierName: string;
    receivedDate: string;
    items: Array<{
        productId?: string;
        barcode?: string;
        name: string;
        quantityReceived: number;
        purchasePrice: number;
        suggestedSalePrice?: number;
        suggestedWholesalePrice?: number;
    }>;
}

// ── Thunks ───────────────────────────────────────────────────────────────────

export const fetchAllPurchases = createAsyncThunk<PurchaseInvoice[]>(
    "purchases/fetchAll",
    async (_, { rejectWithValue }) => {
        const res = await fetch(BASE);
        if (!res.ok) return rejectWithValue("فشل جلب فواتير الشراء");
        return res.json();
    }
);

export const addPurchaseInvoice = createAsyncThunk<
    PurchaseInvoice,
    PurchaseInvoiceInput
>(
    "purchases/add",
    async (payload, { rejectWithValue }) => {
        const res = await fetch(`${BASE}/add`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!res.ok) return rejectWithValue(json.message);
        return json.invoice;
    }
);