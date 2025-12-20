const { Router } = require("express");
const prisma = require("../prisma");
const { requireAuth } = require("../middleware/auth");

const router = Router();

// 1. Search users by email
router.get("/search", requireAuth, async (req, res) => {
  try {
    const { q } = req.query;
    const users = await prisma.user.findMany({
      where: {
        email: { contains: q, mode: 'insensitive' },
        NOT: { id: req.user.userId } 
      },
      select: { id: true, name: true, email: true }
    });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: "Internal server error during search" });
  }
});

// 2. Send an invite
router.post("/invite", requireAuth, async (req, res) => {
  try {
    const { receiverId } = req.body;
    const senderId = req.user.userId;

    if (!receiverId) return res.status(400).json({ error: "Receiver ID is required" });

    // Check if receiver exists
    const receiver = await prisma.user.findUnique({ where: { id: receiverId } });
    if (!receiver) return res.status(404).json({ error: "Target user not found" });

    // Prevent duplicate invites (check both directions)
    const existing = await prisma.invite.findFirst({
      where: {
        OR: [
          { senderId, receiverId },
          { senderId: receiverId, receiverId: senderId }
        ]
      }
    });

    if (existing) return res.status(400).json({ error: "Invite already exists" });

    const invite = await prisma.invite.create({
      data: { senderId, receiverId, status: "pending" }
    });

    res.json(invite);
  } catch (err) {
    console.error("INVITE ERROR:", err);
    res.status(500).json({ error: "Internal server error creating invite" });
  }
});

// 3. Get all my invites
router.get("/invites", requireAuth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const invites = await prisma.invite.findMany({
      where: {
        OR: [{ senderId: userId }, { receiverId: userId }]
      },
      include: {
        sender: { select: { id: true, name: true, email: true } },
        receiver: { select: { id: true, name: true, email: true } }
      }
    });
    res.json(invites);
  } catch (err) {
    res.status(500).json({ error: "Internal server error fetching invites" });
  }
});

// 4. Accept/Reject Invite
router.put("/invite/:id", requireAuth, async (req, res) => {
  try {
    const { status } = req.body; 
    const invite = await prisma.invite.update({
      where: { id: req.params.id },
      data: { status }
    });
    res.json(invite);
  } catch (err) {
    res.status(500).json({ error: "Internal server error updating invite" });
  }
});

// 5. Get current team (accepted invites)
router.get("/team", requireAuth, async (req, res) => {
  try {
    const userId = req.user.userId;

    const invites = await prisma.invite.findMany({
      where: {
        status: "accepted",
        OR: [{ senderId: userId }, { receiverId: userId }]
      },
      include: {
        sender: { select: { id: true, name: true, email: true } },
        receiver: { select: { id: true, name: true, email: true } }
      }
    });

    const team = invites.map(i =>
      i.senderId === userId ? i.receiver : i.sender
    );

    res.json(team);
  } catch (err) {
    res.status(500).json({ error: "Internal server error fetching team" });
  }
});

module.exports = router;