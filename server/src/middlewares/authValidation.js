import { body } from "express-validator";

const emailRule = body("email")
  .trim()
  .isEmail()
  .withMessage("Please provide a valid email")
  .normalizeEmail({ gmail_remove_dots: false });

export const loginValidation = [
  emailRule,

  body("password")
    .notEmpty()
    .withMessage("Password is required"),

  body("role")
    .optional()
    .isIn(["admin"])
    .withMessage("Only administrators can sign in"),
];

export const signupValidation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ max: 100 })
    .withMessage("Name cannot exceed 100 characters"),

  emailRule,

  body("password")
    .isLength({ min: 8, max: 128 })
    .withMessage("Password must be between 8 and 128 characters"),

  body("role")
    .isIn(["admin"])
    .withMessage("Only administrators can sign up"),

  body("adminCode")
    .if(body("role").equals("admin"))
    .trim()
    .notEmpty()
    .withMessage("Admin invite code is required for admin signup")
    .isLength({ max: 200 })
    .withMessage("Admin invite code is too long"),
];

// These validate the request before the controller executes.