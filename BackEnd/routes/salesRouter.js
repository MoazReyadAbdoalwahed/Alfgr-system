import express from "express";
import { checkoutInvoice, getAllSalesInvoices, returnInvoice } from "../controllers/salesController.js";

const router = express.Router();

// GET -> http://localhost:5000/api/sales
// جلب جميع الفواتير (مبيعات ومرتجعات) لعرضها في التقارير
router.get("/", getAllSalesInvoices);

// POST -> http://localhost:5000/api/sales/checkout
// تسجيل فاتورة مبيعات جديدة وخصم الكميات من المخزن
router.post("/checkout", checkoutInvoice);

// POST -> http://localhost:5000/api/sales/return
// تسجيل فاتورة مرتجع جديدة وإعادة السلع للمخزن
router.post("/return", returnInvoice); // ↩️ تم إضافة هذا السطر للمرتجعات

export default router;