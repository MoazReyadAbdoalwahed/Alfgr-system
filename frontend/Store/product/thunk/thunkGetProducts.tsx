import { createAsyncThunk } from "@reduxjs/toolkit";

const BASE = "http://localhost:5000/api/products";

// ── Types ────────────────────────────────────────────────────────────────────

export interface Product {
    _id: string;
    name: string;
    wholesalePrice: number;
    purchasePrice?: number;
    salePrice: number;
    stock: number;
    sku?: string;
    category: string;
    createdAt: string;
    updatedAt: string;
}

export interface ProductInput {
    name: string;
    wholesalePrice: number;
    purchasePrice?: number;
    salePrice: number;
    stock: number;
    // optional new field: initialStock is preferred when creating a product
    initialStock?: number;
    sku?: string;
    category?: string;
}

// ── Thunks ───────────────────────────────────────────────────────────────────

export const fetchAllProducts = createAsyncThunk<Product[]>(
    "products/fetchAll",
    async (_, { rejectWithValue }) => {
        const res = await fetch(BASE);
        if (!res.ok) return rejectWithValue("فشل جلب المنتجات");
        return res.json();
    }
);

export const fetchProductById = createAsyncThunk<Product, string>(
    "products/fetchById",
    async (id, { rejectWithValue }) => {
        const res = await fetch(`${BASE}/${id}`);
        if (!res.ok) return rejectWithValue("المنتج غير موجود");
        return res.json();
    }
);

export const addProduct = createAsyncThunk<Product, ProductInput>(
    "products/add",
    async (data, { rejectWithValue }) => {
        const res = await fetch(`${BASE}/add`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        });
        const json = await res.json();
        if (!res.ok) return rejectWithValue(json.message);
        return json.product;
    }
);

export const updateProduct = createAsyncThunk<
    Product,
    { id: string; data: Partial<ProductInput> }
>(
    "products/update",
    async ({ id, data }, { rejectWithValue }) => {
        const res = await fetch(`${BASE}/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        });
        const json = await res.json();
        if (!res.ok) return rejectWithValue(json.message);
        return json.product;
    }
);

export const deleteProduct = createAsyncThunk<string, string>(
    "products/delete",
    async (id, { rejectWithValue }) => {
        const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
        if (!res.ok) {
            const json = await res.json();
            return rejectWithValue(json.message);
        }
        return id;
    }
);