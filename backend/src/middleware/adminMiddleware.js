
function adminMiddleware(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({
      message: "Access denied. Admin permission required.",
      status: "error"
    });
  }
  next();
}
module.exports = adminMiddleware;
