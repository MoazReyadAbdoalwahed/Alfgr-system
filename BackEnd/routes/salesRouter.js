import express from "express";
import { checkoutInvoice, getAllSalesInvoices } from "../controllers/salesController.js";

const router = express.Router();

// GET -> http://localhost:5000/api/sales
router.get("/", getAllSalesInvoices); // ✅ ADD THIS

// POST -> http://localhost:5000/api/sales/checkout
router.post("/checkout", checkoutInvoice);

export default router;