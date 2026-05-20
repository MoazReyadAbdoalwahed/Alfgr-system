import { createAsyncThunk } from "@reduxjs/toolkit";

const BASE = "http://localhost:5000/api/categories";

export interface Category {
    _id: string;
    name: string;
    description?: string;
    color: string;
    createdAt: string;
    updatedAt: string;
}

export interface CategoryInput {
    name: string;
    description?: string;
    color: string;
}

// Fetch all categories
export const fetchAllCategories = createAsyncThunk<Category[]>(
    "categories/fetchAll",
    async (_, { rejectWithValue }) => {
        try {
            const res = await fetch(BASE);
            if (!res.ok) return rejectWithValue("فشل جلب الفئات");
            return res.json();
        } catch (error: any) {
            return rejectWithValue(error.message);
        }
    }
);

// Add category
export const addCategory = createAsyncThunk<Category, CategoryInput>(
    "categories/add",
    async (data, { rejectWithValue }) => {
        try {
            const res = await fetch(`${BASE}/add`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });
            const json = await res.json();
            if (!res.ok) return rejectWithValue(json.message);
            return json.category;
        } catch (error: any) {
            return rejectWithValue(error.message);
        }
    }
);

// Update category
export const updateCategory = createAsyncThunk<
    Category,
    { id: string; data: Partial<CategoryInput> }
>(
    "categories/update",
    async ({ id, data }, { rejectWithValue }) => {
        try {
            const res = await fetch(`${BASE}/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });
            const json = await res.json();
            if (!res.ok) return rejectWithValue(json.message);
            return json.category;
        } catch (error: any) {
            return rejectWithValue(error.message);
        }
    }
);

// Delete category
export const deleteCategory = createAsyncThunk<string, string>(
    "categories/delete",
    async (id, { rejectWithValue }) => {
        try {
            const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
            if (!res.ok) {
                const json = await res.json();
                return rejectWithValue(json.message);
            }
            return id;
        } catch (error: any) {
            return rejectWithValue(error.message);
        }
    }
);
