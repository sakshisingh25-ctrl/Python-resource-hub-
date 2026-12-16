const jwt = require("jsonwebtoken");

function optionalAuth(req, res, next) {
    const authHeader = req.headers.authorization;

    // Guest user: continue without authentication
    if (!authHeader) {
        req.user = null;
        return next();
    }

    if (!authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Invalid authorization format",
            status: "error"
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = decoded;
        next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token",
            status: "error"
        });
    }
}

module.exports = optionalAuth;