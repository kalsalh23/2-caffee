"use client";

import { createContext, useContext, useEffect, useReducer, ReactNode } from "react";
import { supabase } from "@/lib/supabase";

export type User = {
  id: string;
  name: string;
  phone: string;
  points: number;
};

type AuthState = {
  user: User | null;
  loading: boolean;
};

type Action =
  | { type: "SET_USER"; user: User | null }
  | { type: "SET_LOADING"; loading: boolean }
  | { type: "UPDATE_POINTS"; points: number };

const STORAGE_KEY = "twoqahwa_auth_v1";

function reducer(state: AuthState, action: Action): AuthState {
  switch (action.type) {
    case "SET_USER":
      return { ...state, user: action.user };
    case "SET_LOADING":
      return { ...state, loading: action.loading };
    case "UPDATE_POINTS":
      if (!state.user) return state;
      return { ...state, user: { ...state.user, points: action.points } };
    default:
      return state;
  }
}

type AuthValue = {
  user: User | null;
  loading: boolean;
  login: (phone: string) => Promise<{ success: boolean; error?: string }>;
  signup: (name: string, phone: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  addPoints: (points: number) => void;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { user: null, loading: true });

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const user = JSON.parse(raw) as User;
        dispatch({ type: "SET_USER", user });
      }
    } catch {
    } finally {
      dispatch({ type: "SET_LOADING", loading: false });
    }
  }, []);

  const persistUser = (user: User | null) => {
    try {
      if (user) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
    }
  };

  const login = async (phone: string) => {
    const cleanPhone = phone.replace(/\s|-/g, "");
    if (!/^[\d+]{9,15}$/.test(cleanPhone)) {
      return { success: false, error: "رقم جوال غير صحيح" };
    }

    const existingUsers = getStoredUsers();
    const user = existingUsers.find((u) => u.phone === cleanPhone);

    if (!user) {
      return { success: false, error: "هذا الرقم غير مسجل، قم بإنشاء حساب أولاً" };
    }

    supabase.from("customers").upsert({ phone: user.phone, name: user.name }).then(() => {});

    dispatch({ type: "SET_USER", user });
    persistUser(user);
    return { success: true };
  };

  const signup = async (name: string, phone: string) => {
    const cleanPhone = phone.replace(/\s|-/g, "");
    if (!name.trim()) {
      return { success: false, error: "الاسم مطلوب" };
    }
    if (!/^[\d+]{9,15}$/.test(cleanPhone)) {
      return { success: false, error: "رقم جوال غير صحيح" };
    }

    const existingUsers = getStoredUsers();
    if (existingUsers.some((u) => u.phone === cleanPhone)) {
      return { success: false, error: "هذا الرقم مسجل مسبقاً، قم بتسجيل الدخول" };
    }

    const newUser: User = {
      id: crypto.randomUUID(),
      name: name.trim(),
      phone: cleanPhone,
      points: 0,
    };

    existingUsers.push(newUser);
    saveUsers(existingUsers);

    supabase.from("customers").upsert({ phone: newUser.phone, name: newUser.name }).then(() => {});

    dispatch({ type: "SET_USER", user: newUser });
    persistUser(newUser);
    return { success: true };
  };

  const logout = () => {
    dispatch({ type: "SET_USER", user: null });
    persistUser(null);
  };

  const addPoints = (points: number) => {
    if (!state.user) return;
    const newPoints = state.user.points + points;
    dispatch({ type: "UPDATE_POINTS", points: newPoints });
    const updatedUser = { ...state.user, points: newPoints };
    persistUser(updatedUser);

    const existingUsers = getStoredUsers();
    const idx = existingUsers.findIndex((u) => u.id === state.user!.id);
    if (idx !== -1) {
      existingUsers[idx] = updatedUser;
      saveUsers(existingUsers);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user: state.user,
        loading: state.loading,
        login,
        signup,
        logout,
        addPoints,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

function getStoredUsers(): User[] {
  try {
    const raw = window.localStorage.getItem("twoqahwa_users_v1");
    return raw ? (JSON.parse(raw) as User[]) : [];
  } catch {
    return [];
  }
}

function saveUsers(users: User[]) {
  try {
    window.localStorage.setItem("twoqahwa_users_v1", JSON.stringify(users));
  } catch {
  }
}