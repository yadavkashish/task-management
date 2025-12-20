const { verifyToken } = require("../utils/jwt");

/**
 * Middleware to require authentication via JWT stored in cookies
 */
function requireAuth(req, res, next) {
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const payload = verifyToken(token);

    // Attach the user data to the request object
    req.user = {
      userId: payload.userId,
      // Note: If your payload includes email, you can add it here too
      // email: payload.email 
    };

    next();
  } catch (err) {
    console.error("AUTH ERROR:", err);
    return res.status(401).json({ error: "Invalid token" });
  }
}

module.exports = { requireAuth };