import React, { useSyncExternalStore } from "react";

import { favoriteKey, toggleProductKeys } from "./favorite-identity";
export { favoriteKey, matchesFavorite } from "./favorite-identity";

const KEY = "user_favorites";
const EVENT = "dcimpress:favorites";
const EMPTY: string[] = [];
let cachedRaw: string | null | undefined;
let cached = EMPTY;
function snapshot(): string[] {
    try {
        const raw = localStorage.getItem(KEY);
        if (raw === cachedRaw) return cached;
        cachedRaw = raw;
        const parsed = JSON.parse(raw || "[]");
        cached = Array.isArray(parsed) ? [...new Set(parsed.filter((v): v is string | number => typeof v === "string" || (typeof v === "number" && Number.isSafeInteger(v) && v > 0)).map(v => favoriteKey(String(v))).filter(Boolean))] : EMPTY;
    } catch { cached = EMPTY; }
    return cached;
}
function subscribe(callback: () => void) {
    const storage = (event: StorageEvent) => { if (event.key === KEY || event.key === null) callback(); };
    window.addEventListener("storage", storage);
    window.addEventListener(EVENT, callback);
    return () => { window.removeEventListener("storage", storage); window.removeEventListener(EVENT, callback); };
}
function toggleProductFavorite(id: unknown, slug: string) {
    const next = toggleProductKeys(snapshot(), id, slug);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { return; }
    window.dispatchEvent(new Event(EVENT));
}
function toggleFavorite(value: string) {
    const key = favoriteKey(value);
    if (!key) return;
    const current = snapshot();
    const next = current.includes(key) ? current.filter(v => v !== key) : [...current, key];
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { return; }
    window.dispatchEvent(new Event(EVENT));
}
export const FavoritesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => <>{children}</>;
export function useFavorites() {
    const favorites = useSyncExternalStore(subscribe, snapshot, () => EMPTY);
    return { favorites, toggleFavorite, toggleProductFavorite, favCount: favorites.length };
}
