import { useState, useRef, useEffect } from "react";
import type { ChangeEvent } from "react";
import {
  Camera,
  Edit2,
  Save,
  User,
  Briefcase,
  FileText,
  X,
  Loader2
} from "lucide-react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

/* =======================
   Types
======================= */

interface ProfileData {
  name: string;
  role: string;
  bio: string;
  image: string | null;
}

interface ProfileFormProps {
  currentData: ProfileData;
  onSave: (data: ProfileData) => void;
  isSaving: boolean;
  onCancel: () => void;
}

interface ProfileViewProps {
  data: ProfileData;
  onEdit: () => void;
}

/* =======================
   Main Component
======================= */

export default function Profile() {
  const [profile, setProfile] = useState<ProfileData>({
    name: "",
    role: "",
    bio: "",
    image: null
  });

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  /* =======================
     Fetch profile
  ======================= */

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/user/me`, {
          credentials: "include"
        });
        const data = await res.json();

        if (res.ok) {
          setProfile({
            name: data.name || "",
            role: data.role || "",
            bio: data.bio || "",
            image: data.image || null
          });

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

  /* =======================
     Save profile
  ======================= */

  const handleSave = async (newData: ProfileData) => {
    try {
      setIsSaving(true);

      const res = await fetch(`${API_BASE_URL}/api/user/profile`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(newData)
      });

      if (!res.ok) throw new Error("Save failed");

      setProfile(newData);
      setIsEditing(false);
    } catch {
      alert("Failed to save profile");
    } finally {
      setIsSaving(false);
    }
  };

  /* =======================
     Loading state
  ======================= */

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="animate-spin text-indigo-600" size={40} />
      </div>
    );
  }

  /* =======================
     UI
  ======================= */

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

/* =======================
   Profile Form
======================= */

function ProfileForm({
  currentData,
  onSave,
  isSaving,
  onCancel
}: ProfileFormProps) {
  const [formData, setFormData] = useState<ProfileData>(currentData);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const processFile = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () =>
      setFormData(prev => ({ ...prev, image: reader.result as string }));
    reader.readAsDataURL(file);
  };

  return (
    <div className="p-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600">
          Edit Profile
        </h2>
        <button onClick={onCancel} className="text-slate-400 hover:text-slate-600">
          <X size={20} />
        </button>
      </div>

      <form
        onSubmit={e => {
          e.preventDefault();
          onSave(formData);
        }}
        className="space-y-4"
      >
        {/* Avatar */}
        <div
          className="relative h-32 w-32 mx-auto mb-6 cursor-pointer group"
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="w-full h-full rounded-3xl border-2 border-dashed border-indigo-200 overflow-hidden bg-slate-50 flex items-center justify-center">
            {formData.image ? (
              <img
                src={formData.image}
                className="w-full h-full object-cover"
                alt="Preview"
              />
            ) : (
              <Camera className="text-slate-300" size={30} />
            )}
            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 flex items-center justify-center">
              <Camera className="text-white" size={20} />
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={e =>
              e.target.files?.[0] && processFile(e.target.files[0])
            }
          />
        </div>

        <input
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Full Name"
          required
          className="w-full p-3 bg-slate-50 border rounded-xl"
        />

        <input
          name="role"
          value={formData.role}
          onChange={handleChange}
          placeholder="Role (e.g. Developer)"
          className="w-full p-3 bg-slate-50 border rounded-xl"
        />

        <textarea
          name="bio"
          value={formData.bio}
          onChange={handleChange}
          placeholder="Tell us about yourself..."
          rows={3}
          className="w-full p-3 bg-slate-50 border rounded-xl resize-none"
        />

        <button
          type="submit"
          disabled={isSaving}
          className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold rounded-xl flex justify-center gap-2"
        >
          {isSaving ? (
            <Loader2 className="animate-spin" size={20} />
          ) : (
            <Save size={20} />
          )}
          {isSaving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}

/* =======================
   Profile View
======================= */

function ProfileView({ data, onEdit }: ProfileViewProps) {
  return (
    <div className="relative bg-white flex flex-col animate-in fade-in zoom-in-95 duration-500">
      <div className="h-32 bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600" />

      <div className="px-8 pb-8 -mt-12">
        <div className="flex justify-between items-end mb-6">
          <div className="w-28 h-28 rounded-3xl border-4 border-white shadow-xl overflow-hidden bg-white">
            {data.image ? (
              <img src={data.image} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-slate-100 flex items-center justify-center">
                <User size={40} className="text-indigo-300" />
              </div>
            )}
          </div>

          <button
            onClick={onEdit}
            className="flex items-center gap-2 px-4 py-2 bg-white border rounded-full shadow-sm hover:text-indigo-600"
          >
            <Edit2 size={16} /> Edit
          </button>
        </div>

        <h1 className="text-2xl font-extrabold">{data.name}</h1>

        <div className="flex items-center gap-2 text-indigo-600 text-sm mt-1">
          <Briefcase size={14} />
          {data.role || "No role specified"}
        </div>

        <div className="my-6 border-t" />

        <h3 className="text-xs font-bold uppercase text-slate-400 flex gap-2">
          <FileText size={12} /> About
        </h3>
        <p className="text-sm text-slate-600 mt-2">
          {data.bio || "No bio yet."}
        </p>
      </div>
    </div>
  );
}
