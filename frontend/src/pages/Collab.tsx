import { useState, useEffect } from "react";
import {
  Search,
  Check,
  Mail,
  Send,
  Users,
  Clock,
  Loader2,
  AlertCircle,
  Bell,
  Trash2
} from "lucide-react";
import { io } from "socket.io-client";

/* =======================
   Config
======================= */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const socket = io(API_BASE_URL, { withCredentials: true });

/* =======================
   Types
======================= */

interface User {
  id: string;
  name?: string;
  email: string;
}

interface Invite {
  id: string;
  senderId: string;
  receiverId: string;
  status: "pending" | "accepted" | "rejected";
  sender: User;
  receiver: User;
}

interface Notification {
  id: string;
  message: string;
  read: boolean;
  createdAt: string;
}

interface UserProps {
  user: { uid: string; email: string } | null;
}

/* =======================
   Component
======================= */

export default function Collab({ user }: UserProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [invites, setInvites] = useState<Invite[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  /* =======================
     Fetchers
  ======================= */

  const fetchInvites = async () => {
    const res = await fetch(`${API_BASE_URL}/api/collab/invites`, {
      credentials: "include"
    });
    if (res.ok) {
      const data: Invite[] = await res.json();
      setInvites(Array.isArray(data) ? data : []);
    }
  };

  const fetchNotifications = async () => {
    const res = await fetch(`${API_BASE_URL}/api/notifications`, {
      credentials: "include"
    });
    if (res.ok) {
      const data: Notification[] = await res.json();
      setNotifications(Array.isArray(data) ? data : []);
    }
  };

  /* =======================
     Effects
  ======================= */

  useEffect(() => {
    if (!user?.uid) return;

    socket.emit("join", user.uid);
    fetchInvites();
    fetchNotifications();
  }, [user]);

  useEffect(() => {
    socket.on("notification:new", (notif: Notification) => {
      setNotifications(prev => [notif, ...prev]);
    });

    return () => {
      socket.off("notification:new");
    };
  }, []);

  useEffect(() => {
    if (searchQuery.length < 2) {
      setSearchResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      const res = await fetch(
        `${API_BASE_URL}/api/collab/search?q=${searchQuery}`,
        { credentials: "include" }
      );
      if (res.ok) {
        const data: User[] = await res.json();
        setSearchResults(Array.isArray(data) ? data : []);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  /* =======================
     Actions
  ======================= */

  const sendInvite = async (receiverId: string) => {
    try {
      setLoading(true);
      setError("");

      const res = await fetch(`${API_BASE_URL}/api/collab/invite`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ receiverId })
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Invite failed");
      }

      fetchInvites();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error");
    } finally {
      setLoading(false);
    }
  };

  const respondToInvite = async (
    inviteId: string,
    status: "accepted" | "rejected"
  ) => {
    await fetch(`${API_BASE_URL}/api/collab/invite/${inviteId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ status })
    });
    fetchInvites();
  };

  const markAllAsRead = async () => {
    await fetch(`${API_BASE_URL}/api/notifications/read-all`, {
      method: "PATCH",
      credentials: "include"
    });
    setNotifications(n => n.map(x => ({ ...x, read: true })));
  };

  const deleteNotification = async (id: string) => {
    await fetch(`${API_BASE_URL}/api/notifications/${id}`, {
      method: "DELETE",
      credentials: "include"
    });
    setNotifications(n => n.filter(x => x.id !== id));
  };

  /* =======================
     Derived State (EXPLICIT TYPES)
  ======================= */

  const incoming: Invite[] = invites.filter(
    i => i.receiverId === user?.uid && i.status === "pending"
  );

  const sent: Invite[] = invites.filter(
    i => i.senderId === user?.uid && i.status === "pending"
  );

  const activeTeam: Invite[] = invites.filter(
    i =>
      i.status === "accepted" &&
      (i.senderId === user?.uid || i.receiverId === user?.uid)
  );

  const unreadCount = notifications.filter(n => !n.read).length;

  /* =======================
     UI
  ======================= */

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* LEFT */}
        <div className="lg:col-span-2 space-y-6">

          {/* Notifications */}
          {notifications.length > 0 && (
            <div className="bg-white p-6 rounded-xl border">
              <div className="flex justify-between items-center mb-4">
                <h2 className="font-bold flex items-center gap-2">
                  <Bell size={18} /> Notifications
                  {unreadCount > 0 && (
                    <span className="bg-red-500 text-white text-xs px-2 rounded-full">
                      {unreadCount}
                    </span>
                  )}
                </h2>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-xs text-indigo-600"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              {notifications.map((n: Notification) => (
                <div
                  key={n.id}
                  className={`p-3 rounded-lg flex justify-between items-start mb-2 border ${
                    n.read ? "bg-slate-50" : "bg-indigo-50"
                  }`}
                >
                  <div>
                    <p className="text-sm font-medium">{n.message}</p>
                    <p className="text-xs text-slate-500">
                      {new Date(n.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <button onClick={() => deleteNotification(n.id)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Search */}
          <div className="bg-white p-6 rounded-xl border">
            <h2 className="font-bold mb-3 flex gap-2 items-center">
              <Search size={18} /> Discover People
            </h2>

            <input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search by email"
              className="w-full px-4 py-2 border rounded-lg"
            />

            {error && (
              <p className="text-red-600 text-sm mt-3 flex gap-1 items-center">
                <AlertCircle size={14} /> {error}
              </p>
            )}

            <div className="grid sm:grid-cols-2 gap-4 mt-6">
              {searchResults.map((u: User) => {
                const existing = invites.find(
                  (i: Invite) => i.senderId === u.id || i.receiverId === u.id
                );

                return (
                  <div key={u.id} className="border p-4 rounded-lg text-center">
                    <p className="font-bold">{u.name || "User"}</p>
                    <p className="text-xs text-slate-500 mb-3">{u.email}</p>

                    {existing?.status === "accepted" ? (
                      <span className="text-green-600 text-sm flex justify-center gap-1">
                        <Check size={14} /> Connected
                      </span>
                    ) : existing?.status === "pending" ? (
                      <span className="text-yellow-600 text-sm flex justify-center gap-1">
                        <Clock size={14} /> Pending
                      </span>
                    ) : (
                      <button
                        onClick={() => sendInvite(u.id)}
                        disabled={loading}
                        className="bg-indigo-600 text-white px-4 py-1.5 rounded-lg text-sm"
                      >
                        {loading ? (
                          <Loader2 className="animate-spin" size={14} />
                        ) : (
                          "Invite"
                        )}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Team */}
          {activeTeam.length > 0 && (
            <div className="bg-white p-6 rounded-xl border">
              <h3 className="font-bold mb-4 flex gap-2 items-center">
                <Users size={18} /> Your Team
              </h3>

              <div className="grid sm:grid-cols-2 gap-3">
                {activeTeam.map((inv: Invite) => {
                  const partner =
                    inv.senderId === user?.uid ? inv.receiver : inv.sender;

                  return (
                    <div key={inv.id} className="p-3 border rounded-lg">
                      <p className="font-medium">
                        {partner.name || partner.email}
                      </p>
                      <p className="text-xs text-slate-500">{partner.email}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT */}
        <div className="space-y-6">

          {/* Incoming */}
          <div className="bg-white p-6 rounded-xl border">
            <h3 className="font-bold mb-3 flex gap-2 items-center">
              <Mail size={18} /> Incoming
            </h3>

            {incoming.length === 0 ? (
              <p className="text-sm text-slate-400">No requests</p>
            ) : (
              incoming.map((inv: Invite) => (
                <div key={inv.id} className="border p-3 rounded-lg mb-2">
                  <p className="font-medium mb-2">
                    {inv.sender.name || inv.sender.email}
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => respondToInvite(inv.id, "accepted")}
                      className="flex-1 bg-indigo-600 text-white text-xs py-1.5 rounded"
                    >
                      Accept
                    </button>
                    <button
                      onClick={() => respondToInvite(inv.id, "rejected")}
                      className="flex-1 border text-xs py-1.5 rounded"
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Sent */}
          <div className="bg-white p-6 rounded-xl border">
            <h3 className="text-sm font-bold text-slate-500 mb-3">
              Sent Requests
            </h3>
            {sent.length === 0 ? (
              <p className="text-xs text-slate-400">None</p>
            ) : (
              sent.map((inv: Invite) => (
                <div key={inv.id} className="flex justify-between text-sm mb-2">
                  <span>{inv.receiver.email}</span>
                  <span className="text-yellow-600 font-bold">PENDING</span>
                </div>
              ))
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
