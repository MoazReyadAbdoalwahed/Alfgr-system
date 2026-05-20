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
    invoiceType: "sales" | "return"; // تمييز نوع الفاتورة في الفرونت إند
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

// الـ Type المخصص لعناصر المرتجع المرسلة للباك إند
export interface ReturnPayloadItem {
    productId: string;
    name: string;
    quantity: number;
    activePrice: number;
}

export interface CheckoutPayload {
    items: CartItem[];
    paymentMethod?: string;
}

// الـ Payload المخصص لإرسال المرتجع
export interface ReturnPayload {
    items: ReturnPayloadItem[];
}

// ── Thunks ───────────────────────────────────────────────────────────────────

// 1. جلب جميع الفواتير (مبيعات ومرتجعات)
export const fetchAllSalesInvoices = createAsyncThunk<SalesInvoice[]>(
    "sales/fetchAll",
    async (_, { rejectWithValue }) => {
        const res = await fetch(BASE);
        if (!res.ok) return rejectWithValue("فشل جلب الفواتير");
        return res.json();
    }
);

// 2. إتمام عملية بيع جديدة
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

// 3. إتمام عملية مرتجع جديدة ↩️
export const submitReturnInvoice = createAsyncThunk<SalesInvoice, ReturnPayload>(
    "sales/submitReturn",
    async (payload, { rejectWithValue }) => {
        const res = await fetch(`${BASE}/return`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!res.ok) return rejectWithValue(json.message || "فشل تسجيل المرتجع");
        return json.invoice; // يعيد الفاتورة الجديدة التي نوعها "return"
    }
);