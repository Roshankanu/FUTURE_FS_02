import crypto from "node:crypto";

import Admin from "../models/Admin.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import generateToken from "../utils/generateToken.js";

const adminExistsMessage =
  "Admin already exists. Delete the existing admin before creating a new one.";

const publicAccount = (account) => ({
  id: account._id,
  name: account.name,
  email: account.email,
  role: account.role,
});

// Constant-time comparison so the invite code cannot be guessed by timing.
const codesMatch = (provided, expected) => {
  const a = crypto.createHash("sha256").update(String(provided ?? "")).digest();
  const b = crypto.createHash("sha256").update(String(expected)).digest();

  return crypto.timingSafeEqual(a, b);
};

// @desc    Register an admin account
// @route   POST /api/auth/signup
// @access  Public (admin signup needs the ADMIN_SIGNUP_CODE invite code)
export const signup = asyncHandler(async (req, res) => {
  const { name, email, password, adminCode } = req.body;
  const role = "admin";

  if (await Admin.exists({})) {
    throw new ApiError(409, adminExistsMessage);
  }

  const expectedCode = process.env.ADMIN_SIGNUP_CODE;

  if (!expectedCode) {
    throw new ApiError(
      403,
      "Admin signup is disabled. Ask the system owner for access."
    );
  }

  if (!codesMatch(adminCode, expectedCode)) {
    throw new ApiError(403, "Invalid admin invite code");
  }

  const existing = await Admin.findOne({ email });

  if (existing) {
    throw new ApiError(409, "An account with this email already exists");
  }

  let account;
  try {
    account = await Admin.create({ name, email, password, role });
  } catch (error) {
    if (
      role === "admin" &&
      error.code === 11000 &&
      (error.keyPattern?.role || error.keyValue?.role === "admin")
    ) {
      throw new ApiError(409, adminExistsMessage);
    }

    throw error;
  }

  // No token here: the person must log in after signing up.
  res.status(201).json({
    success: true,
    message: "Account created successfully. Please log in.",
    user: publicAccount(account),
  });
});

// @desc    Login as an admin
// @route   POST /api/auth/login
// @access  Public
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const role = "admin";
  const account = await Admin.findOne({ email }).select("+password");

  if (!account || !(await account.comparePassword(password))) {
    throw new ApiError(401, "Invalid email or password");
  }

  const token = generateToken(account._id, role);

  res.status(200).json({
    success: true,
    message: "Login successful",
    token,
    user: publicAccount(account),
  });
});

// @desc    Get logged-in account profile
// @route   GET /api/auth/me
// @access  Private
export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: publicAccount(req.account),
  });
});

// @desc    Delete the logged-in admin account
// @route   DELETE /api/auth/me
// @access  Private (admin)
export const deleteAdminAccount = asyncHandler(async (req, res) => {
  const account = await Admin.findByIdAndDelete(req.account._id);

  if (!account) {
    throw new ApiError(404, "Admin account not found");
  }

  res.status(200).json({
    success: true,
    message: "Admin account deleted successfully",
  });
});