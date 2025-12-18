// import api from "../utils/axios";
// import type { Task } from "../types/task"

// export const fetchTasks = async (): Promise<Task[]> => {
//   const res = await api.get("/tasks");
//   return res.data;
// };

// export const createTask = async (data: Partial<Task>) => {
//   const res = await api.post("/tasks", data);
//   return res.data;
// };

// export const updateTask = async (id: string, data: Partial<Task>) => {
//   const res = await api.patch(`/tasks/${id}`, data);
//   return res.data;
// };

import type { Task } from "../types/task";
import { mockTasks } from "./mockTasks";

/**
 * Fetch tasks (mocked)
 */
export const fetchTasks = async (): Promise<Task[]> => {
  await new Promise(res => setTimeout(res, 500));
  return mockTasks;
};

/**
 * Create task (mocked)
 */
export const createTask = async (data: Partial<Task>): Promise<Task> => {
  await new Promise(res => setTimeout(res, 300));

  const newTask: Task = {
    id: crypto.randomUUID(),
    title: data.title ?? "Untitled",
    description: data.description ?? "",
    dueDate: data.dueDate ?? new Date().toISOString(),
    priority: data.priority ?? "LOW",
    status: "TODO",
    creatorId: "mock-user",
    assignedToId: data.assignedToId ?? "mock-user"
  };

  mockTasks.push(newTask);
  return newTask;
};

