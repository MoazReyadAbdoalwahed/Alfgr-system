import express from "express";
import {
    addProduct,
    getAllProducts,
    getProductById,
    updateProduct,
    deleteProduct
} from "../controllers/productController.js";

const router = express.Router();

router.post("/add", addProduct);         // POST -> http://localhost:5000/api/products/add
router.get("/", getAllProducts);         // GET  -> http://localhost:5000/api/products
router.get("/:id", getProductById);     // GET  -> http://localhost:5000/api/products/ID_المنتج
router.put("/:id", updateProduct);     // PUT  -> http://localhost:5000/api/products/ID_المنتج
router.delete("/:id", deleteProduct);  // DELETE -> http://localhost:5000/api/products/ID_المنتج

export default router;