const { Router } = require("express");
const prisma = require("../prisma");
const { requireAuth } = require("../middleware/auth");

const router = Router();

/**
 * @route   GET /api/users/me
 * @desc    Get current logged-in user details
 */
router.get("/me", requireAuth, async (req, res) => {
  try {
    console.log("REQ.USER:", req.user);

    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: "User ID missing" });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        profileCompleted: true,
        fullName: true,
        age: true,
        bio: true
      }
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json(user);
  } catch (err) {
    console.error("GET /me ERROR:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * @route   PUT /api/users/profile
 * @desc    Create or Update user profile details
 */
router.put("/profile", requireAuth, async (req, res) => {
  try {
    const { name, role, bio, image } = req.body;
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { 
        name, 
        role, 
        bio, 
        image, 
        profileCompleted: true 
      }
    });

    res.json(updatedUser);
  } catch (error) {
    console.error("UPDATE_PROFILE_ERROR:", error);
    res.status(500).json({ error: "Failed to update profile" });
  }
});

module.exports = router;