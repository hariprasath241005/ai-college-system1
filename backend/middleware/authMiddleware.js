const jwt = require("jsonwebtoken")

const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret_key_change_in_production"

/**
 * Middleware to verify JWT token and attach user to request
 */
const authMiddleware = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1]

    if (!token) {
      return res.status(401).json({ error: "No token provided. Please login." })
    }

    const decoded = jwt.verify(token, JWT_SECRET)
    req.user = { id: decoded.userId }
    next()
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ error: "Token expired. Please login again." })
    }
    return res.status(401).json({ error: "Invalid token. Please login." })
  }
}

/**
 * Middleware to check if user has specific role
 */
const roleMiddleware = (allowedRoles) => {
  return async (req, res, next) => {
    try {
      const User = require("../models/User")
      const userId = req.user?.id

      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" })
      }

      const user = await User.findById(userId)

      if (!user) {
        return res.status(404).json({ error: "User not found" })
      }

      if (!allowedRoles.includes(user.role)) {
        return res.status(403).json({
          error: `Access denied. Required role(s): ${allowedRoles.join(", ")}`
        })
      }

      req.user.role = user.role
      next()
    } catch (error) {
      res.status(500).json({ error: "Server error checking permissions" })
    }
  }
}

module.exports = {
  authMiddleware,
  roleMiddleware
}
