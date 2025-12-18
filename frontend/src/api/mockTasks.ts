
import type { Task } from "../types/task";

export const mockTasks: Task[] = [
  {
    id: "1",
    title: "Design Dashboard",
    description: "Create responsive dashboard UI",
    dueDate: new Date().toISOString(),
    priority: "HIGH",
    status: "IN_PROGRESS",
    creatorId: "u1",
    assignedToId: "u2"
  },
  {
    id: "2",
    title: "Setup Backend",
    description: "Initialize Express + Prisma",
    dueDate: new Date().toISOString(),
    priority: "MEDIUM",
    status: "TODO",
    creatorId: "u1",
    assignedToId: "u1"
  }
];
