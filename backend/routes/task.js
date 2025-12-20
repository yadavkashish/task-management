import { Router } from "express";
import prisma from "../prisma";
import { requireAuth } from "../middleware/auth";

const router = Router();

/* ================= GET ALL TASKS ================= */
router.get("/", requireAuth, async (req, res) => {
  const userId = req.user!.userId;

  try {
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
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch tasks" });
  }
});

/* ================= CREATE TASK & NOTIFY ================= */
router.post("/", requireAuth, async (req, res) => {
  const userId = req.user!.userId;
  const { title, description, priority, status, dueDate, assignedToId } = req.body;

  try {
    // 1. If assigning to someone else, verify they are a collaborator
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
        return res.status(403).json({ error: "You can only assign tasks to accepted collaborators." });
      }
    }

    // 2. Create the Task
    const task = await prisma.task.create({
      data: {
        title,
        description,
        priority,
        status,
        dueDate: new Date(dueDate),
        creatorId: userId,
        assignedToId: assignedToId || null
      },
      include: {
        creator: { select: { id: true, name: true, email: true } },
        assignedTo: { select: { id: true, name: true, email: true } }
      }
    });

    const io = req.app.get("io");

    // 3. Update the Creator's Dashboard immediately
    io.to(userId).emit("task:created", task);
    
    // 4. If assigned to someone else, handle Notification + Red Dot
    if (task.assignedToId && task.assignedToId !== userId) {
      // Update Assignee's Dashboard Task List
      io.to(task.assignedToId).emit("task:created", task);

      // Create Database Notification (This feeds the Collab page)
      const notification = await prisma.notification.create({
        data: {
          userId: task.assignedToId,
          message: `New task assigned by ${task.creator.name || task.creator.email}: ${task.title}`,
          read: false
        }
      });
      
      // Emit Notification Event (This triggers the Red Dot in Header and update in Collab)
      io.to(task.assignedToId).emit("notification:new", notification);
    }

    res.json(task);
  } catch (error) {
    console.error("TASK_CREATE_ERROR:", error);
    res.status(500).json({ error: "Internal server error creating task" });
  }
});

/* ================= UPDATE TASK ================= */
router.put("/:id", requireAuth, async (req, res) => {
  const userId = req.user!.userId;
  const taskId = req.params.id;

  try {
    const task = await prisma.task.findUnique({ where: { id: taskId } });
    if (!task) return res.status(404).json({ error: "Task not found" });

    // Both creator and assignee can update (for status/details)
    if (task.creatorId !== userId && task.assignedToId !== userId) {
      return res.status(403).json({ error: "Unauthorized access to this task" });
    }

    const updated = await prisma.task.update({
      where: { id: taskId },
      data: req.body,
      include: {
        creator: { select: { id: true, name: true, email: true } },
        assignedTo: { select: { id: true, name: true, email: true } }
      }
    });

    const io = req.app.get("io");
    io.to(updated.creatorId).emit("task:updated", updated);
    if (updated.assignedToId && updated.assignedToId !== updated.creatorId) {
      io.to(updated.assignedToId).emit("task:updated", updated);
    }

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: "Update failed" });
  }
});

/* ================= DELETE TASK ================= */
router.delete("/:id", requireAuth, async (req, res) => {
  const userId = req.user!.userId;
  
  try {
    const task = await prisma.task.findUnique({ where: { id: req.params.id } });

    if (!task) return res.status(404).json({ error: "Task not found" });
    if (task.creatorId !== userId) {
      return res.status(403).json({ error: "Only the creator can delete this task" });
    }

    await prisma.task.delete({ where: { id: task.id } });

    const io = req.app.get("io");
    io.to(task.creatorId).emit("task:deleted", task.id);
    if (task.assignedToId) {
      io.to(task.assignedToId).emit("task:deleted", task.id);
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Delete failed" });
  }
});

export default router;