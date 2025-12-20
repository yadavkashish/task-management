const { Router } = require("express");
const prisma = require("../prisma");
const { requireAuth } = require("../middleware/auth");

const router = Router();

/**
 * @route   GET /api/notifications
 * @desc    Fetch all notifications for the logged-in user
 */
router.get("/", requireAuth, async (req, res) => {
  try {
    console.log("Fetching notifications for user:", req.user); // Debug log
    
    // In JS, we remove the "!" non-null assertion
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: "User ID not found in session" });
    }

    const notifications = await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    console.log(`Found ${notifications.length} notifications for user ${userId}`); // Debug log
    res.json(notifications);
  } catch (error) {
    console.error("Error fetching notifications:", error);
    res.status(500).json({ error: "Internal server error", details: error.message });
  }
});

/**
 * @route   PATCH /api/notifications/read-all
 * @desc    Mark all notifications as read (useful for clearing the red dot)
 */
router.patch("/read-all", requireAuth, async (req, res) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: "User ID not found in session" });
    }

    const result = await prisma.notification.updateMany({
      where: { userId, read: false },
      data: { read: true },
    });

    console.log(`Marked ${result.count} notifications as read for user ${userId}`);
    res.json({ success: true, count: result.count });
  } catch (error) {
    console.error("Error marking notifications as read:", error);
    res.status(500).json({ error: "Failed to update notifications" });
  }
});

/**
 * @route   DELETE /api/notifications/:id
 * @desc    Delete a specific notification
 */
router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({ error: "User ID not found in session" });
    }

    // We use deleteMany to ensure the user can only delete a notification that belongs to them
    const result = await prisma.notification.deleteMany({
      where: {
        id,
        userId,
      },
    });

    if (result.count === 0) {
      return res.status(404).json({ error: "Notification not found or unauthorized" });
    }

    console.log(`Deleted notification ${id} for user ${userId}`);
    res.json({ success: true, message: "Notification deleted" });
  } catch (error) {
    console.error("Error deleting notification:", error);
    res.status(500).json({ error: "Failed to delete notification" });
  }
});

module.exports = router;