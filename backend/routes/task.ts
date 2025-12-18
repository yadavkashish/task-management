import { Router } from "express";
import prisma from "../prisma";
import { requireAuth } from "../middleware/auth";

const router = Router();

/* ================= GET TASKS ================= */

router.get("/", requireAuth, async (req, res) => {
  const userId = req.user!.userId;

  const tasks = await prisma.task.findMany({
    where: {
      OR: [{ creatorId: userId }, { assignedToId: userId }]
    },
    include: {
      creator: { select: { id: true, name: true, email: true } },
      assignedTo: { select: { id: true, name: true, email: true } }
    },
    orderBy: { createdAt: "desc" }
  });

  res.json(tasks);
});

/* ================= CREATE ================= */

router.post("/", requireAuth, async (req, res) => {
  const userId = req.user!.userId;
  const { title, description, priority, status, dueDate, assignedToId } = req.body;

  if (assignedToId && assignedToId !== userId) {
    const collab = await prisma.invite.findFirst({
      where: {
        status: "accepted",
        OR: [
          { senderId: userId, receiverId: assignedToId },
          { senderId: assignedToId, receiverId: userId }
        ]
      }
    });

    if (!collab) {
      return res.status(403).json({ error: "Not your collaborator" });
    }
  }

  const task = await prisma.task.create({
    data: {
      title,
      description,
      priority,
      status,
      dueDate: new Date(dueDate),
      creatorId: userId,
      assignedToId: assignedToId || null
    }
  });

  const io = req.app.get("io");
  io.to(userId).emit("task:created", task);
  if (task.assignedToId) io.to(task.assignedToId).emit("task:created", task);

  res.json(task);
});

/* ================= UPDATE ================= */

router.put("/:id", requireAuth, async (req, res) => {
  const userId = req.user!.userId;
  const taskId = req.params.id;

  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) return res.status(404).json({ error: "Task not found" });

  if (task.creatorId !== userId && task.assignedToId !== userId) {
    return res.status(403).json({ error: "Not allowed" });
  }

  const updated = await prisma.task.update({
    where: { id: taskId },
    data: req.body
  });

  const io = req.app.get("io");
  io.to(updated.creatorId).emit("task:updated", updated);
  if (updated.assignedToId) io.to(updated.assignedToId).emit("task:updated", updated);

  res.json(updated);
});

/* ================= DELETE ================= */

router.delete("/:id", requireAuth, async (req, res) => {
  const userId = req.user!.userId;
  const task = await prisma.task.findUnique({ where: { id: req.params.id } });

  if (!task || task.creatorId !== userId) {
    return res.status(403).json({ error: "Only creator can delete" });
  }

  await prisma.task.delete({ where: { id: task.id } });

  const io = req.app.get("io");
  io.to(task.creatorId).emit("task:deleted", task.id);
  if (task.assignedToId) io.to(task.assignedToId).emit("task:deleted", task.id);

  res.json({ success: true });
});

export default router;
