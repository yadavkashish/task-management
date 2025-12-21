import { useEffect, useState } from "react";

interface User {
  uid: string;
  email: string;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/user/me`, {
      credentials: "include"
    })
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (data) {
          setUser({ uid: data.id, email: data.email });
        } else {
          setUser(null);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  return { user, loading, setUser };
}
