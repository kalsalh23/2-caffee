"use client";

import { createContext, useContext, useEffect, useReducer, ReactNode } from "react";

const STORAGE_KEY = "twoqahwa_fav_v1";

type FavState = { ids: string[]; hydrated: boolean };
type Action =
  | { type: "HYDRATE"; ids: string[] }
  | { type: "TOGGLE"; id: string }
  | { type: "CLEAR" };

function reducer(state: FavState, action: Action): FavState {
  switch (action.type) {
    case "HYDRATE":
      return { ids: action.ids, hydrated: true };
    case "TOGGLE":
      return {
        ...state,
        ids: state.ids.includes(action.id)
          ? state.ids.filter((x) => x !== action.id)
          : [action.id, ...state.ids],
      };
    case "CLEAR":
      return { ids: [], hydrated: true };
    default:
      return state;
  }
}

type FavValue = {
  ids: string[];
  hydrated: boolean;
  isFav: (id: string) => boolean;
  toggle: (id: string) => void;
  clear: () => void;
};

const FavContext = createContext<FavValue | null>(null);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { ids: [], hydrated: false });

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      dispatch({ type: "HYDRATE", ids: raw ? (JSON.parse(raw) as string[]) : [] });
    } catch {
      dispatch({ type: "HYDRATE", ids: [] });
    }
  }, []);

  useEffect(() => {
    if (!state.hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.ids));
    } catch {}
  }, [state.ids, state.hydrated]);

  return (
    <FavContext.Provider
      value={{
        ids: state.ids,
        hydrated: state.hydrated,
        isFav: (id) => state.ids.includes(id),
        toggle: (id) => dispatch({ type: "TOGGLE", id }),
        clear: () => dispatch({ type: "CLEAR" }),
      }}
    >
      {children}
    </FavContext.Provider>
  );
}

export function useFavorites(): FavValue {
  const ctx = useContext(FavContext);
  if (!ctx) throw new Error("useFavorites must be used within FavoritesProvider");
  return ctx;
}