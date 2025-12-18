import React, { useState, useRef, useEffect, ChangeEvent } from 'react';
import { Camera, Edit2, Save, User, Briefcase, FileText, X, Loader2 } from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface ProfileData {
  name: string;
  role: string;
  bio: string;
  image: string | null;
}

export default function Profile() {
  const [profile, setProfile] = useState<ProfileData>({
    name: '',
    role: '',
    bio: '',
    image: null,
  });
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // 1. Fetch data from DB on load
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/user/me`, { credentials: 'include' });
        const data = await res.json();
        if (res.ok) {
          setProfile({
            name: data.name || '',
            role: data.role || '',
            bio: data.bio || '',
            image: data.image || null,
          });
          // If no name is set, automatically open editor for first-time users
          if (!data.name) setIsEditing(true);
        }
      } catch (err) {
        console.error("Error loading profile:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  // 2. Save data to DB
  const handleSave = async (newData: ProfileData) => {
    setIsSaving(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/user/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newData),
        credentials: 'include',
      });
      if (res.ok) {
        setProfile(newData);
        setIsEditing(false);
      }
    } catch (err) {
      alert("Failed to save profile");
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="animate-spin text-indigo-600" size={40} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[conic-gradient(at_top_right,_var(--tw-gradient-stops))] from-indigo-200 via-slate-100 to-indigo-200 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-white/50">
        {isEditing ? (
          <ProfileForm 
            currentData={profile} 
            onSave={handleSave} 
            isSaving={isSaving} 
            onCancel={() => setIsEditing(false)} 
          />
        ) : (
          <ProfileView data={profile} onEdit={() => setIsEditing(true)} />
        )}
      </div>
    </div>
  );
}

/* ------------------ FORM COMPONENT ------------------ */

function ProfileForm({ currentData, onSave, isSaving, onCancel }: any) {
  const [formData, setFormData] = useState<ProfileData>(currentData);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const processFile = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => setFormData((prev) => ({ ...prev, image: reader.result as string }));
    reader.readAsDataURL(file);
  };

  return (
    <div className="p-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600">
          Edit Profile
        </h2>
        <button onClick={onCancel} className="text-slate-400 hover:text-slate-600 transition-colors">
          <X size={20}/>
        </button>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); onSave(formData); }} className="space-y-4">
        <div 
          className="relative h-32 w-32 mx-auto mb-6 cursor-pointer group"
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="w-full h-full rounded-3xl border-2 border-dashed border-indigo-200 overflow-hidden bg-slate-50 flex items-center justify-center">
            {formData.image ? (
              <img src={formData.image} className="w-full h-full object-cover" alt="Preview" />
            ) : (
              <Camera className="text-slate-300" size={30} />
            )}
            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <Camera className="text-white" size={20} />
            </div>
          </div>
          <input 
            ref={fileInputRef} 
            type="file" 
            accept="image/*" 
            className="hidden" 
            onChange={(e) => e.target.files?.[0] && processFile(e.target.files[0])} 
          />
        </div>

        <div className="space-y-4">
          <input
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 transition-all"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Full Name"
            required
          />
          <input
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 transition-all"
            name="role"
            value={formData.role}
            onChange={handleChange}
            placeholder="Role (e.g. Developer)"
          />
          <textarea
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 resize-none transition-all"
            name="bio"
            value={formData.bio}
            onChange={handleChange}
            placeholder="Tell us about yourself..."
            rows={3}
          />
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/30 transition-all flex justify-center items-center gap-2 active:scale-95"
        >
          {isSaving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
          {isSaving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}

/* ------------------ VIEW COMPONENT ------------------ */

function ProfileView({ data, onEdit }: { data: ProfileData; onEdit: () => void }) {
  return (
    <div className="relative bg-white flex flex-col animate-in fade-in zoom-in-95 duration-500">
      {/* Header Gradient */}
      <div className="h-32 w-full bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 relative">
        <div className="absolute inset-0 bg-white/10 backdrop-blur-[2px]"></div>
      </div>

      <div className="px-8 pb-8 flex-1 relative">
        {/* Avatar */}
        <div className="flex justify-between items-end -mt-12 mb-6">
          <div className="w-28 h-28 rounded-3xl border-4 border-white shadow-xl bg-white overflow-hidden">
            {data.image ? (
              <img src={data.image} alt={data.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-slate-100 flex items-center justify-center text-indigo-300">
                <User size={40} />
              </div>
            )}
          </div>
          
          <button
            onClick={onEdit}
            className="flex items-center gap-2 px-4 py-2 bg-white text-slate-700 font-semibold rounded-full border border-slate-200 shadow-sm hover:shadow-md hover:text-indigo-600 transition-all active:scale-95"
          >
            <Edit2 size={16} /> <span className="text-sm">Edit</span>
          </button>
        </div>

        {/* Content */}
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            {data.name || "Set your name"}
          </h1>
          <div className="flex items-center gap-2 text-indigo-600 font-medium text-sm">
            <Briefcase size={14} />
            <span>{data.role || "No role specified"}</span>
          </div>
        </div>

        <div className="my-6 border-t border-slate-100"></div>

        <div className="space-y-2">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
            <FileText size={12} /> About
          </h3>
          <p className="text-slate-600 leading-relaxed text-sm">
            {data.bio || "No bio yet. Tell the world who you are!"}
          </p>
        </div>
      </div>
    </div>
  );
}