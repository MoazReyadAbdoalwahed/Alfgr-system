import express from "express";
import {
    addCategory,
    getAllCategories,
    getCategoryById,
    updateCategory,
    deleteCategory
} from "../controllers/categoryController.js";

const router = express.Router();

router.post("/add", addCategory);           // POST   -> http://localhost:5000/api/categories/add
router.get("/", getAllCategories);          // GET    -> http://localhost:5000/api/categories
router.get("/:id", getCategoryById);        // GET    -> http://localhost:5000/api/categories/ID_الفئة
router.put("/:id", updateCategory);         // PUT    -> http://localhost:5000/api/categories/ID_الفئة
router.delete("/:id", deleteCategory);      // DELETE -> http://localhost:5000/api/categories/ID_الفئة

export default router;
