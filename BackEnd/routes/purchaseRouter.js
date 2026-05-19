import express from "express";
import { addPurchaseInvoice, getAllPurchaseInvoices } from "../controllers/purchaseController.js";

const router = express.Router();

// GET -> http://localhost:5000/api/purchase
router.get("/", getAllPurchaseInvoices);

// POST -> http://localhost:5000/api/purchase/add
router.post("/add", addPurchaseInvoice);

export default router;