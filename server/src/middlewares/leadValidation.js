import { body, param, query } from "express-validator";

const leadValidation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ max: 100 })
    .withMessage("Name cannot exceed 100 characters"),

    body("email")
    .trim()
    .isEmail()
    .withMessage("Enter a valid email address")
    .normalizeEmail({ gmail_remove_dots: false })
    .isLength({ max: 254 })
    .withMessage("Email is too long"),

    body("phone")
    .optional()
    .trim()
    .isLength({ max: 30 })
    .withMessage("Phone number is too long"),

  body("message")
    .trim()
    .notEmpty()
    .withMessage("Message is required")
    .isLength({ max: 2000 })
    .withMessage("Message cannot exceed 2000 characters"),

  body("source")
    .optional()
    .isIn(["Website", "Social Media", "Referral", "Other"])
    .withMessage("Invalid lead source"),

  body("status")
    .optional()
    .isIn(["new", "contacted", "converted"])
    .withMessage("Invalid lead status"),

  body("followUpDate")
    .optional({ values: "null" })
    .isISO8601()
    .withMessage("Follow-up date must be a valid ISO date"),
];

const updateLeadValidation = [
  body("name")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Name cannot be empty")
    .isLength({ max: 100 })
    .withMessage("Name cannot exceed 100 characters"),

  body("email")
    .optional()
    .trim()
    .isEmail()
    .withMessage("Enter a valid email address")
    .normalizeEmail({ gmail_remove_dots: false })
    .isLength({ max: 254 })
    .withMessage("Email is too long"),

  body("phone")
    .optional()
    .trim()
    .isLength({ max: 30 })
    .withMessage("Phone number is too long"),

  body("message")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Message cannot be empty")
    .isLength({ max: 2000 })
    .withMessage("Message cannot exceed 2000 characters"),

  body("source")
    .optional()
    .isIn(["Website", "Social Media", "Referral", "Other"])
    .withMessage("Invalid lead source"),

  body("status")
    .optional()
    .isIn(["new", "contacted", "converted"])
    .withMessage("Invalid lead status"),

  body("followUpDate")
    .optional({ values: "null" })
    .isISO8601()
    .withMessage("Follow-up date must be a valid ISO date"),
];

const mongoIdValidation = [
  param("id")
    .isMongoId()
    .withMessage("Invalid lead ID"),
];

const noteValidation = [
  body("text")
    .trim()
    .notEmpty()
    .withMessage("Note cannot be empty")
    .isLength({ max: 1000 })
    .withMessage("Note cannot exceed 1000 characters"),
];

const noteIdValidation = [
  param("id").isMongoId().withMessage("Invalid lead ID"),
  param("noteId").isMongoId().withMessage("Invalid note ID"),
];

const listLeadValidation = [
  query("status")
    .optional({ values: "falsy" })
    .isIn(["new", "contacted", "converted"])
    .withMessage("Invalid status filter"),

  query("source")
    .optional({ values: "falsy" })
    .isIn(["Website", "Social Media", "Referral", "Other"])
    .withMessage("Invalid source filter"),

  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer"),

    query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100"),

  query("sortBy")
    .optional()
    .isIn(["createdAt", "updatedAt", "name", "email"]),

  query("order")
    .optional()
    .isIn(["asc", "desc"]),
];


export {
  leadValidation,
  updateLeadValidation,
  mongoIdValidation,
  listLeadValidation,
  noteValidation,
  noteIdValidation,
};