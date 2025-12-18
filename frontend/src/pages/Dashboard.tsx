import React, { useState, useEffect } from "react";
import { io } from "socket.io-client";
import { motion, AnimatePresence } from "framer-motion";
import {
  Layout,
  Plus,
  Calendar,
  User as UserIcon,
  LogOut,
  Trash2,
  Edit2,
  CheckCircle2,
  Clock,
  ChevronDown,
  Users,
  AlertCircle
} from "lucide-react";

/* ================= CONFIG & CONSTANTS ================= */

const API = import.meta.env.VITE_API_BASE_URL;
const socket = io(API, { withCredentials: true });

const PRIORITY = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  URGENT: "Urgent"
};

const STATUS = {
  TODO: "To Do",
  IN_PROGRESS: "In Progress",
  REVIEW: "Review",
  COMPLETED: "Completed"
};

/* ================= THEME HELPERS ================= */

const priorityStyles: Record<string, string> = {
  Low: "bg-blue-50 text-blue-600 ring-blue-200",
  Medium: "bg-amber-50 text-amber-600 ring-amber-200",
  High: "bg-orange-50 text-orange-600 ring-orange-200",
  Urgent: "bg-red-50 text-red-600 ring-red-200"
};

const statusStyles: Record<string, string> = {
  "To Do": "bg-slate-100 text-slate-600",
  "In Progress": "bg-indigo-50 text-indigo-600",
  "Review": "bg-purple-50 text-purple-600",
  "Completed": "bg-emerald-50 text-emerald-600"
};

/* ================= MAIN COMPONENT ================= */

export default function TaskManager() {
  const [user, setUser] = useState<any>(null);
  const [team, setTeam] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [view, setView] = useState<"dashboard" | "all">("dashboard");
  const [editingTask, setEditingTask] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetch(`${API}/api/user/me`, { credentials: "include" })
      .then(r => r.json())
      .then(u => {
        setUser(u);
        socket.emit("join", u.id);
      });

    fetch(`${API}/api/tasks`, { credentials: "include" })
      .then(r => r.json())
      .then(setTasks);

    fetch(`${API}/api/collab/team`, { credentials: "include" })
      .then(r => r.json())
      .then(setTeam);
  }, []);

  useEffect(() => {
    socket.on("task:created", t => setTasks(prev => [t, ...prev]));
    socket.on("task:updated", t => setTasks(prev => prev.map(x => (x.id === t.id ? t : x))));
    socket.on("task:deleted", id => setTasks(prev => prev.filter(x => x.id !== id)));
    return () => { 
      socket.off("task:created"); 
      socket.off("task:updated"); 
      socket.off("task:deleted"); 
    };
  }, []);

  const saveTask = async (data: any) => {
    const method = editingTask ? "PUT" : "POST";
    const url = editingTask ? `${API}/api/tasks/${editingTask.id}` : `${API}/api/tasks`;
    const payload = editingTask ? data : { ...data, creatorId: user.id };

    await fetch(url, {
      method,
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    setIsModalOpen(false);
    setEditingTask(null);
  };

  const updateTaskStatus = async (taskId: string, newStatus: string) => {
    await fetch(`${API}/api/tasks/${taskId}`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus })
    });
  };

  const filteredTasks = view === "dashboard" 
    ? tasks.filter(t => t.assignedToId === user?.id && t.status !== STATUS.COMPLETED)
    : tasks;

  if (!user) return (
    <div className="h-screen w-full flex items-center justify-center bg-slate-50">
      <motion.div 
        animate={{ rotate: 360 }} 
        transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
        className="h-8 w-8 border-2 border-indigo-600 border-t-transparent rounded-full" 
      />
    </div>
  );

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans text-slate-900">
      {/* SIDEBAR */}
      <aside className="w-72 bg-white border-r border-slate-200 flex flex-col z-10 shadow-sm">
        <div className="p-2">
            <div className="flex items-center gap-2 text-indigo-600">
               
            </div>
        </div>

        <nav className="flex-1 px-6 space-y-1">
          <SidebarLink 
            icon={<Layout size={19} />} 
            label="My Dashboard" 
            active={view === "dashboard"} 
            onClick={() => setView("dashboard")} 
          />
          <SidebarLink 
            icon={<CheckCircle2 size={19} />} 
            label="All Project Tasks" 
            active={view === "all"} 
            onClick={() => setView("all")} 
          />
          
          <div className="pt-10 pb-4 px-3 text-[11px] font-bold text-slate-400 uppercase tracking-widest flex items-center justify-between">
            <span>Team Members</span>
            <Users size={14} />
          </div>
          <div className="space-y-1 overflow-y-auto max-h-64 pr-2 custom-scrollbar">
             <div className="px-4 py-3 text-sm flex items-center gap-3 bg-indigo-50 rounded-xl text-indigo-700 font-semibold">
               <div className="w-2 h-2 rounded-full bg-indigo-500" />
               {user.name || "Me (Owner)"}
             </div>
             {team.map(m => (
               <div key={m.id} className="px-4 py-3 text-sm text-slate-500 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-all flex items-center gap-3 cursor-default">
                 <div className="w-2 h-2 rounded-full bg-slate-300" />
                 {m.name || m.email}
               </div>
             ))}
          </div>
        </nav>

       
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col min-w-0 bg-slate-50">
        <header className="h-20 bg-white border-b border-slate-200 px-10 flex justify-between items-center shrink-0">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              {view === "dashboard" ? "Personal Focus" : "Full Workspace"}
            </h1>
            <p className="text-xs text-slate-500 font-medium mt-0.5 uppercase tracking-wide">
              Live collaboration active
            </p>
          </div>

          <button
            onClick={() => { setEditingTask(null); setIsModalOpen(true); }}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl flex items-center gap-2 shadow-lg shadow-indigo-200 transition-all active:scale-95 font-bold text-sm"
          >
            <Plus size={18} /> Create Task
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-10">
          <div className="max-w-4xl mx-auto">
            <AnimatePresence mode="popLayout">
              {filteredTasks.length > 0 ? (
                filteredTasks.map(task => (
                  <TaskCard 
                    key={task.id} 
                    task={task} 
                    onEdit={() => { setEditingTask(task); setIsModalOpen(true); }}
                    onDelete={() => { if(confirm("Permanently delete this task?")) fetch(`${API}/api/tasks/${task.id}`, { method: "DELETE", credentials: "include" }) }}
                    onStatusUpdate={updateTaskStatus}
                    user={user}
                  />
                ))
              ) : (
                <EmptyState />
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* MODAL */}
      <AnimatePresence>
        {isModalOpen && (
          <TaskFormModal
            onClose={() => setIsModalOpen(false)}
            onSave={saveTask}
            initialData={editingTask}
            user={user}
            team={team}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

/* ================= SUB-COMPONENTS ================= */

function SidebarLink({ icon, label, active, onClick }: any) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
        active 
          ? "bg-slate-900 text-white shadow-md" 
          : "text-slate-500 hover:text-slate-900 hover:bg-slate-100"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function TaskCard({ task, onEdit, onDelete, onStatusUpdate, user }: any) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="group bg-white p-6 rounded-2xl border border-slate-200 mb-5 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-500/5 transition-all relative overflow-hidden"
    >
      <div className="flex justify-between items-start gap-6">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h3 className="font-bold text-slate-900 text-lg leading-snug group-hover:text-indigo-600 transition-colors">
              {task.title}
            </h3>
            
            <div className="relative">
              <select
                value={task.status}
                onChange={(e) => onStatusUpdate(task.id, e.target.value)}
                className={`appearance-none pl-3 pr-8 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border-none ring-1 ring-inset ring-transparent cursor-pointer focus:ring-indigo-500 transition-all ${statusStyles[task.status]}`}
              >
                {Object.values(STATUS).map(s => <option key={s} value={s} className="bg-white text-slate-900">{s}</option>)}
              </select>
              <ChevronDown size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none opacity-50" />
            </div>
          </div>

          <p className="text-[15px] text-slate-500 line-clamp-2 mb-5 leading-relaxed">
            {task.description || "No description provided for this task."}
          </p>
          
          <div className="flex flex-wrap items-center gap-5">
            <span className={`inline-flex items-center rounded-lg px-2.5 py-1 text-[11px] font-bold ring-1 ring-inset ${priorityStyles[task.priority]}`}>
              {task.priority.toUpperCase()}
            </span>

            <div className="flex items-center gap-2 text-slate-400 font-semibold text-xs">
              <Clock size={15} />
              <span>{new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
            </div>

            <div className="flex items-center gap-2 text-slate-400 font-semibold text-xs border-l border-slate-200 pl-5">
              <UserIcon size={15} />
              <span className="max-w-[120px] truncate">
                {task.assignedToId === user.id ? "Me" : task.assignedTo?.name || "Unassigned"}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={onEdit} className="p-2.5 hover:bg-slate-100 text-slate-400 hover:text-slate-900 rounded-xl transition-colors">
            <Edit2 size={17} />
          </button>
          <button onClick={onDelete} className="p-2.5 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-xl transition-colors">
            <Trash2 size={17} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function TaskFormModal({ onClose, onSave, initialData, user, team }: any) {
  const [data, setData] = useState({
    title: initialData?.title || "",
    description: initialData?.description || "",
    dueDate: initialData?.dueDate?.split("T")[0] || "",
    priority: initialData?.priority || PRIORITY.MEDIUM,
    status: initialData?.status || STATUS.TODO,
    assignedToId: initialData?.assignedToId || user.id
  });

  return (
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-6"
    >
      <motion.form
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        onSubmit={e => { e.preventDefault(); onSave(data); }}
        className="bg-white border border-slate-200 rounded-[32px] w-full max-w-xl shadow-2xl overflow-hidden"
      >
        <div className="px-10 pt-10 pb-8">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h3 className="text-2xl font-bold text-slate-900">
                {initialData ? "Refine Task" : "Launch New Task"}
              </h3>
              <p className="text-sm text-slate-500 font-medium mt-1">Specify task details for the team.</p>
            </div>
            <div className="bg-slate-100 p-3 rounded-2xl text-slate-400">
              <AlertCircle size={20} />
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">Task Title</label>
              <input
                maxLength={100}
                className="w-full bg-slate-50 border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-indigo-500 rounded-2xl p-4 outline-none transition-all font-medium text-slate-900 placeholder:text-slate-400"
                placeholder="Ex: API Integration"
                value={data.title}
                onChange={e => setData({ ...data, title: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">Description</label>
              <textarea
                className="w-full bg-slate-50 border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-indigo-500 rounded-2xl p-4 outline-none transition-all h-32 resize-none font-medium text-slate-900 placeholder:text-slate-400"
                placeholder="Explain the scope..."
                value={data.description}
                onChange={e => setData({ ...data, description: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">Due Date</label>
                <input
                  type="date"
                  className="w-full bg-slate-50 border-none ring-1 ring-slate-200 rounded-2xl p-4 outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-semibold text-slate-900"
                  value={data.dueDate}
                  onChange={e => setData({ ...data, dueDate: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">Priority</label>
                <select
                  className="w-full bg-slate-50 border-none ring-1 ring-slate-200 rounded-2xl p-4 outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-semibold text-slate-900 appearance-none"
                  value={data.priority}
                  onChange={e => setData({ ...data, priority: e.target.value })}
                >
                  {Object.values(PRIORITY).map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">Assign To</label>
              <select
                className="w-full bg-slate-50 border-none ring-1 ring-slate-200 rounded-2xl p-4 outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-semibold text-slate-900 appearance-none"
                value={data.assignedToId}
                onChange={e => setData({ ...data, assignedToId: e.target.value })}
              >
                <option value={user.id}>Me</option>
                {team.map((u: any) => <option key={u.id} value={u.id}>{u.name || u.email}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="bg-slate-50 px-10 py-8 flex justify-end gap-4 border-t border-slate-200">
          <button 
            type="button" onClick={onClose}
            className="px-6 py-3 text-sm font-bold text-slate-400 hover:text-slate-900 transition-colors"
          >
            Cancel
          </button>
          <button className="bg-indigo-600 text-white hover:bg-indigo-700 px-8 py-3 rounded-2xl text-sm font-extrabold transition-all active:scale-95 shadow-xl shadow-indigo-100">
            {initialData ? "Apply Changes" : "Create Task"}
          </button>
        </div>
      </motion.form>
    </motion.div>
  );
}

function EmptyState() {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-32 text-slate-400"
    >
      <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl mb-6">
        <CheckCircle2 size={48} className="text-indigo-500" />
      </div>
      <p className="font-bold text-xl text-slate-900">Workspace Clear</p>
      <p className="text-sm font-medium mt-1">Ready to start something new?</p>
    </motion.div>
  );
}