import { Router } from "express";

import {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrder,
  updateOrderStatus,
  deleteOrder,
  cancelOrder,
  verifyPortonePayment,
  previewCheckout,
} from "../controllers/orderController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = Router();

router.use(protect);

// Checkout helpers
router.get("/preview", previewCheckout);

// Create — prepare order (Portone or demo)
router.post("/", createOrder);
router.post("/verify-payment", verifyPortonePayment);

// Read — list
router.get("/mine", getMyOrders);
router.get("/", authorize("admin"), getAllOrders);

// Read — single
router.get("/:id", getOrderById);

// Update — admin (full / partial)
router.put("/:id", authorize("admin"), updateOrder);
router.patch("/:id", authorize("admin"), updateOrder);
router.patch("/:id/status", authorize("admin"), updateOrderStatus);

// User action — cancel own order
router.post("/:id/cancel", cancelOrder);

// Delete — admin
router.delete("/:id", authorize("admin"), deleteOrder);

export default router;
