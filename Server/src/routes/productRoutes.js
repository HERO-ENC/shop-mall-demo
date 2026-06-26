import { Router } from "express";

import {
  getProducts,
  getProductById,
  registerProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/productController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = Router();

router.get("/", getProducts);
router.post("/register", protect, authorize("admin"), registerProduct);
router.get("/:id", getProductById);
router.post("/", protect, authorize("admin"), registerProduct);
router.put("/:id", protect, authorize("admin"), updateProduct);
router.delete("/:id", protect, authorize("admin"), deleteProduct);

export default router;
