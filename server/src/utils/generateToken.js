import jwt from "jsonwebtoken";

// The role is stored in the token so the API knows which collection to check.
const generateToken = (accountId, role = "admin") => {
  return jwt.sign(
    { id: accountId, role },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );
};

export default generateToken;