import { Router } from "express";

import {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  updateUserRole,
  deleteUser,
} from "../controllers/userController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = Router();

router.route("/").get(getUsers).post(createUser);
router.patch("/:id/role", protect, authorize("admin"), updateUserRole);
router.route("/:id").get(getUserById).put(updateUser).delete(deleteUser);

export default router;
