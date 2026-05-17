import express from "express";
import { addPurchaseInvoice } from "../controllers/purchaseController.js";

const router = express.Router();

// مسار اعتماد فاتورة توريد جديدة وضخ المنتجات للمخزن
// POST -> http://localhost:5000/api/purchase/add
router.post("/add", addPurchaseInvoice);

export default router;