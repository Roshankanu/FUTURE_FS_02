import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";
import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";

// Verifies the JWT and loads the logged-in account (admin or user).
const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new ApiError(401, "Authentication required");
  }

  const token = authHeader.split(" ")[1];

  let decoded;

  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new ApiError(401, "Invalid or expired token");
  }

  // Tokens issued before roles existed have no role and belong to admins.
  const role = decoded.role === "user" ? "user" : "admin";
  const Model = role === "user" ? User : Admin;

  const account = await Model.findById(decoded.id);

  if (!account) {
    throw new ApiError(401, "Account not found");
  }

  req.account = account;
  req.role = role;

  if (role === "admin") {
    req.admin = account;
  } else {
    req.user = account;
  }

  next();
});

// Allows only the listed roles. Use after `protect`.
const authorize =
  (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.role)) {
      throw new ApiError(
        403,
        "You do not have permission to perform this action"
      );
    }

    next();
  };

const adminOnly = authorize("admin");
const userOnly = authorize("user");

export { protect, authorize, adminOnly, userOnly };