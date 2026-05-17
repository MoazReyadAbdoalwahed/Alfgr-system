import express from "express";
import { getDashboardStats } from "../controllers/dashboardController.js";

const router = express.Router();

// مسار جلب إحصائيات لوحة التحكم والتقارير المالية
// GET -> http://localhost:5000/api/dashboard/stats
router.get("/stats", getDashboardStats);

export default router;