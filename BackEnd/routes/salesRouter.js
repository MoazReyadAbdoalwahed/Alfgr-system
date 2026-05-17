import express from "express";
import { checkoutInvoice } from "../controllers/salesController.js";

const router = express.Router();

router.post("/checkout", checkoutInvoice); // POST -> http://localhost:5000/api/sales/checkout

export default router;