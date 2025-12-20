import React, { useState, useEffect } from 'react';
import { 
  Search, Check, Mail, Send, Users, Clock, Loader2, AlertCircle, Bell, X, Trash2
} from 'lucide-react';
import { io } from 'socket.io-client';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const socket = io(API_BASE_URL, { withCredentials: true });

interface UserProps {
  user: { uid: string; email: string } | null;
}

export default function Collab({ user }: UserProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [invites, setInvites] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch Notifications
  const fetchNotifications = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/notifications`, { credentials: 'include' });
      if (!res.ok) throw new Error("Failed to fetch notifications");
      const data = await res.json();
      setNotifications(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching notifications:", err);
    }
  };

  // Fetch Invites
  const fetchInvites = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/collab/invites`, { credentials: 'include' });
      if (!res.ok) throw new Error("Failed to fetch invites");
      const data = await res.json();
      setInvites(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching invites:", err);
    }
  };

  useEffect(() => {
    if (user?.uid) {
      socket.emit("join", user.uid);
      fetchInvites();
      fetchNotifications();
    }
  }, [user]);

  // Listen for real-time notifications
  useEffect(() => {
    socket.on("notification:new", (notification) => {
      setNotifications(prev => [notification, ...prev]);
    });

    return () => {
      socket.off("notification:new");
    };
  }, []);

  // Search Logic
  useEffect(() => {
    if (searchQuery.length < 2) {
      setSearchResults([]);
      return;
    }
    const delayDebounce = setTimeout(async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/collab/search?q=${searchQuery}`, { credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data);
        }
      } catch (err) {
        console.error("Search failed:", err);
      }
    }, 400);
    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  // Send Invite
  const sendInvite = async (receiverId: string) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE_URL}/api/collab/invite`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ receiverId }),
        credentials: 'include'
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invite failed");
      
      await fetchInvites();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Respond to Invite
  const respondToInvite = async (inviteId: string, status: 'accepted' | 'rejected') => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/collab/invite/${inviteId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
        credentials: 'include'
      });
      if (res.ok) await fetchInvites();
    } catch (err) {
      console.error("Response failed:", err);
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      await fetch(`${API_BASE_URL}/api/notifications/read-all`, {
        method: 'PATCH',
        credentials: 'include'
      });
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (err) {
      console.error("Failed to mark as read:", err);
    }
  };

  // Delete notification
  const deleteNotification = async (id: string) => {
    try {
      await fetch(`${API_BASE_URL}/api/notifications/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      setNotifications(prev => prev.filter(n => n.id !== id));
    } catch (err) {
      console.error("Failed to delete notification:", err);
    }
  };

  // Derived State
  const incoming = invites.filter(i => i.receiverId === user?.uid && i.status === 'pending');
  const sent = invites.filter(i => i.senderId === user?.uid && i.status === 'pending');
  const activeTeam = invites.filter(i => 
    i.status === 'accepted' && (i.senderId === user?.uid || i.receiverId === user?.uid)
  );
  const unreadNotifications = notifications.filter(n => !n.read);

  return (
    <div className="min-h-screen bg-slate-50 p-4 lg:p-8">
      <main className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Notifications Section */}
          {notifications.length > 0 && (
            <section className="bg-white rounded-xl shadow-sm p-6 border border-slate-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Bell className="w-5 h-5 text-indigo-500" /> 
                  Notifications
                  {unreadNotifications.length > 0 && (
                    <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                      {unreadNotifications.length}
                    </span>
                  )}
                </h2>
                {unreadNotifications.length > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-xs text-indigo-600 hover:text-indigo-700 font-medium"
                  >
                    Mark all as read
                  </button>
                )}
              </div>

              <div className="space-y-3 max-h-96 overflow-y-auto">
                {notifications.map((notif: any) => (
                  <div
                    key={notif.id}
                    className={`p-4 rounded-lg border flex items-start justify-between gap-3 ${
                      notif.read 
                        ? 'bg-slate-50 border-slate-200' 
                        : 'bg-indigo-50/50 border-indigo-200'
                    }`}
                  >
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-900">{notif.message}</p>
                      <p className="text-xs text-slate-500 mt-1">
                        {new Date(notif.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <button
                      onClick={() => deleteNotification(notif.id)}
                      className="text-slate-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="bg-white rounded-xl shadow-sm p-6 border border-slate-200">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Search className="w-5 h-5 text-indigo-500" /> Discover People
            </h2>
            <input
              type="text"
              placeholder="Search by email..."
              className="w-full px-4 py-3 bg-slate-50 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />

            {error && (
              <div className="mt-4 p-3 bg-red-50 text-red-600 rounded-lg flex items-center gap-2 text-sm">
                <AlertCircle size={16} /> {error}
              </div>
            )}

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {searchResults.map((u: any) => {
                const existingInvite = invites.find(i => i.senderId === u.id || i.receiverId === u.id);
                
                return (
                  <div key={u.id} className="border border-slate-100 p-5 rounded-xl flex flex-col items-center text-center bg-white hover:shadow-md transition-shadow">
                    <div className="w-16 h-16 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center text-xl font-bold mb-3">
                      {u.name?.charAt(0) || 'U'}
                    </div>
                    <h3 className="font-bold text-slate-900">{u.name || "User"}</h3>
                    <p className="text-sm text-slate-500 mb-4">{u.email}</p>

                    {existingInvite?.status === 'accepted' ? (
                      <span className="w-full py-2 bg-green-50 text-green-600 rounded-lg text-sm font-medium flex items-center justify-center gap-2"><Check size={16} /> Connected</span>
                    ) : existingInvite?.status === 'pending' ? (
                      <span className="w-full py-2 bg-yellow-50 text-yellow-700 rounded-lg text-sm font-medium flex items-center justify-center gap-2"><Clock size={16} /> Pending</span>
                    ) : (
                      <button 
                        disabled={loading}
                        onClick={() => sendInvite(u.id)}
                        className="w-full py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 flex items-center justify-center gap-2"
                      >
                        {loading ? <Loader2 className="animate-spin" size={16} /> : <Send size={16} />} Invite
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {activeTeam.length > 0 && (
            <section className="bg-white rounded-xl shadow-sm p-6 border border-slate-200">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2"><Users className="text-green-500"/> Your Team</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {activeTeam.map(inv => {
                  const partner = inv.senderId === user?.uid ? inv.receiver : inv.sender;
                  return (
                    <div key={inv.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg border border-slate-100">
                      <div className="w-10 h-10 bg-green-600 text-white rounded-full flex items-center justify-center font-bold">{partner.name?.charAt(0)}</div>
                      <div className="overflow-hidden">
                        <p className="text-sm font-bold text-slate-900 truncate">{partner.name || partner.email}</p>
                        <p className="text-xs text-slate-500 truncate">{partner.email}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        <div className="space-y-6">
          <section className="bg-white rounded-xl shadow-sm p-6 border border-slate-200">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><Mail className="text-indigo-500"/> Incoming</h3>
            {incoming.length === 0 ? <p className="text-sm text-slate-400 text-center">No new requests</p> : (
              incoming.map(inv => (
                <div key={inv.id} className="p-4 border border-indigo-50 rounded-lg bg-indigo-50/30 mb-3">
                  <p className="text-sm font-bold text-slate-900 mb-1">{inv.sender.name || inv.sender.email}</p>
                  <div className="flex gap-2 mt-3">
                    <button onClick={() => respondToInvite(inv.id, 'accepted')} className="flex-1 bg-indigo-600 text-white py-1.5 rounded-md text-xs font-bold">Accept</button>
                    <button onClick={() => respondToInvite(inv.id, 'rejected')} className="flex-1 bg-white border text-slate-600 py-1.5 rounded-md text-xs font-bold">Decline</button>
                  </div>
                </div>
              ))
            )}
          </section>

          <section className="bg-white rounded-xl shadow-sm p-6 border border-slate-200">
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Sent Requests</h3>
            {sent.length === 0 ? <p className="text-xs text-slate-400 text-center italic">None</p> : sent.map(inv => (
              <div key={inv.id} className="flex justify-between items-center py-2 border-b last:border-0">
                <span className="text-sm text-slate-700 truncate mr-2">{inv.receiver.email}</span>
                <span className="text-[10px] font-bold bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full shrink-0">PENDING</span>
              </div>
            ))}
          </section>
        </div>
      </main>
    </div>
  );
}