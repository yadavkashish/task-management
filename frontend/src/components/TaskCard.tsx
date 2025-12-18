import type { Task } from "../types/task";

const priorityColors: Record<string, string> = {
  LOW: "bg-slate-700 text-slate-200",
  MEDIUM: "bg-indigo-600/20 text-indigo-400",
  HIGH: "bg-orange-600/20 text-orange-400",
  URGENT: "bg-rose-600/20 text-rose-400"
};

const statusColors: Record<string, string> = {
  TODO: "text-slate-400",
  IN_PROGRESS: "text-indigo-400",
  REVIEW: "text-yellow-400",
  COMPLETED: "text-emerald-400"
};

export default function TaskCard({ task }: { task: Task }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 hover:border-slate-700 transition">
      <div className="flex items-start justify-between mb-2">
        <h3 className="font-medium text-sm">
          {task.title}
        </h3>
        <span
          className={`text-xs px-2 py-1 rounded ${priorityColors[task.priority]}`}
        >
          {task.priority}
        </span>
      </div>

      <p className="text-sm text-slate-400 line-clamp-2">
        {task.description}
      </p>

      <div className="flex justify-between items-center mt-4 text-xs">
        <span className={statusColors[task.status]}>
          {task.status.replace("_", " ")}
        </span>
        <span className="text-slate-500">
          {new Date(task.dueDate).toLocaleDateString()}
        </span>
      </div>
    </div>
  );
}
