const jwt = require("jsonwebtoken");
const pool = require("../config/db");
async function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Authorization header missing or invalid",
      status: "error"
    });
  }
  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    const result = await pool.query(
      "SELECT id, role FROM users WHERE id = $1",
      [decoded.id]
    );
    if (result.rows.length === 0) {
      return res.status(401).json({
        message: "User not found",
        status: "error"
      });
    }
    req.user = {
      id: result.rows[0].id,
      role: result.rows[0].role
    };
    next();
  } catch (err) {
    console.error("Authentication error:", err);
    return res.status(401).json({
      message: "Invalid or expired token",
      status: "error"
    });
  }
}

module.exports = authMiddleware;
