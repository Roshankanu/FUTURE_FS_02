import express from "express";

import {
  signup,
  login,
  getMe,
  deleteAdminAccount,
} from "../controllers/authController.js";

import {
  loginValidation,
  signupValidation,
} from "../middlewares/authValidation.js";
import validate from "../middlewares/validateMiddlewares.js";
import {
  protect,
  adminOnly,
} from "../middlewares/authMiddlewares.js";

const router = express.Router();

// Public signup route (user or admin)
router.post("/signup", signupValidation, validate, signup);

// Public login route (user or admin)
router.post("/login", loginValidation, validate, login);

// Protected current account route
router.get("/me", protect, getMe);
router.delete("/me", protect, adminOnly, deleteAdminAccount);

export default router;