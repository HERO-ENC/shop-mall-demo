import { Router } from "express";

import {
  getWishlist,
  addWishlistItem,
  removeWishlistItem,
  clearWishlist,
} from "../controllers/wishlistController.js";
import { protect } from "../middleware/auth.js";

const router = Router();

router.use(protect);

router.get("/", getWishlist);
router.post("/items", addWishlistItem);
router.delete("/items/:itemId", removeWishlistItem);
router.delete("/", clearWishlist);

export default router;
