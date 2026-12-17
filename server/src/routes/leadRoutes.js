import express from "express";

import {
  createLead,
  createPublicLead,
  getAllLead,
  getMyLeads,
  getLeadById,
  updateLead,
  deleteLead,
  getLeadStats,
  addLeadNote,
  deleteLeadNote,
} from "../controllers/leadController.js";

import {
  protect,
  adminOnly,
  userOnly,
} from "../middlewares/authMiddlewares.js";
import validate from "../middlewares/validateMiddlewares.js";

import {
  leadValidation,
  updateLeadValidation,
  mongoIdValidation,
  listLeadValidation,
  noteValidation,
  noteIdValidation,
} from "../middlewares/leadValidation.js";

const router = express.Router();

// Public visitors: submit a lead without an account
router.post("/public", leadValidation, validate, createPublicLead);

// Logged-in users and admins: submit a new lead
router.post("/", protect, leadValidation, validate, createLead);

// User only: leads submitted by the logged-in user
router.get("/my", protect, userOnly, getMyLeads);

// Admin only: everything below
router.get(
  "/",
  protect,
  adminOnly,
  listLeadValidation,
  validate,
  getAllLead
);

router.get("/stats", protect, adminOnly, getLeadStats);

router.post(
  "/:id/notes",
  protect,
  adminOnly,
  mongoIdValidation,
  noteValidation,
  validate,
  addLeadNote
);

router.delete(
  "/:id/notes/:noteId",
  protect,
  adminOnly,
  noteIdValidation,
  validate,
  deleteLeadNote
);

router.get(
  "/:id",
  protect,
  adminOnly,
  mongoIdValidation,
  validate,
  getLeadById
);

router.patch(
  "/:id",
  protect,
  adminOnly,
  mongoIdValidation,
  updateLeadValidation,
  validate,
  updateLead
);

router.delete(
  "/:id",
  protect,
  adminOnly,
  mongoIdValidation,
  validate,
  deleteLead
);

export default router;