import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { createTask } from "../api/tasks.api";
import { useQueryClient } from "@tanstack/react-query";

const schema = z.object({
  title: z.string().max(100),
  description: z.string(),
  dueDate: z.string(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]),
  assignedToId: z.string()
});

type FormData = z.infer<typeof schema>;

export default function TaskForm() {
  const qc = useQueryClient();
  const { register, handleSubmit, reset } = useForm<FormData>({
    resolver: zodResolver(schema)
  });

  const onSubmit = async (data: FormData) => {
    await createTask(data);
    qc.invalidateQueries({ queryKey: ["tasks"] });
    reset();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid md:grid-cols-2 gap-4">
  <input
    {...register("title")}
    placeholder="Task title"
    className="bg-slate-950 border border-slate-800 rounded px-3 py-2 text-sm"
  />

  <select
    {...register("priority")}
    className="bg-slate-950 border border-slate-800 rounded px-3 py-2 text-sm"
  >
    <option value="LOW">Low</option>
    <option value="MEDIUM">Medium</option>
    <option value="HIGH">High</option>
    <option value="URGENT">Urgent</option>
  </select>

  <textarea
    {...register("description")}
    placeholder="Description"
    className="md:col-span-2 bg-slate-950 border border-slate-800 rounded px-3 py-2 text-sm"
  />

  <input
    type="datetime-local"
    {...register("dueDate")}
    className="bg-slate-950 border border-slate-800 rounded px-3 py-2 text-sm"
  />

  <input
    {...register("assignedToId")}
    placeholder="Assignee ID"
    className="bg-slate-950 border border-slate-800 rounded px-3 py-2 text-sm"
  />

  <button className="md:col-span-2 bg-emerald-600 hover:bg-emerald-500 transition py-2 rounded text-sm font-medium">
    Create Task
  </button>
</form>

  );
}
