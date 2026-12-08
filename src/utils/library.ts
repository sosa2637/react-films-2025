import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "../lib/firebase";

export type MediaKind = "movie" | "tv";
export type LibraryCollection = "favorites" | "watchlist";

export type MediaRecord = {
  id: number;
  kind: MediaKind;
  title: string;
  poster_path: string | null;
  overview: string;
  vote_average: number;
  savedAt: number;
  watchedAt?: number;
};

export type MediaInput = {
  id: number;
  title?: string;
  name?: string;
  poster_path?: string | null;
  overview?: string;
  vote_average?: number;
};

export type LibrarySnapshot = {
  favorites: MediaRecord[];
  watchlist: MediaRecord[];
  history: MediaRecord[];
};

const STORAGE_KEY = "la-bobine:personal-library";
const CHANGE_EVENT = "la-bobine-library-change";

const emptyLibrary = (): LibrarySnapshot => ({ favorites: [], watchlist: [], history: [] });

function readLibrary(): LibrarySnapshot {
  if (typeof window === "undefined") return emptyLibrary();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyLibrary();
    const parsed = JSON.parse(raw) as Partial<LibrarySnapshot>;
    return {
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      watchlist: Array.isArray(parsed.watchlist) ? parsed.watchlist : [],
      history: Array.isArray(parsed.history) ? parsed.history : [],
    };
  } catch {
    return emptyLibrary();
  }
}

function writeLibrary(library: LibrarySnapshot) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(library));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    // Le stockage local est facultatif : Firestore reste la source synchronisée.
  }

  const currentUser = auth.currentUser;
  if (currentUser) {
    void setDoc(doc(db, "users", currentUser.uid, "library", "snapshot"), {
      ...library,
      updatedAt: Date.now(),
    }).catch((error) => {
      console.error("Impossible de synchroniser la bibliothèque avec Firestore :", error);
    });
  }
}

export function getLibrarySnapshot() {
  return readLibrary();
}

export function replaceLibrarySnapshot(library: LibrarySnapshot) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(library));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    // La copie locale sert uniquement de cache.
  }
}

export function toMediaRecord(item: MediaInput, kind: MediaKind): MediaRecord {
  return {
    id: item.id,
    kind,
    title: item.title || item.name || "Titre indisponible",
    poster_path: item.poster_path || null,
    overview: item.overview || "",
    vote_average: Number(item.vote_average || 0),
    savedAt: Date.now(),
  };
}

export function toggleLibraryCollection(collection: LibraryCollection, item: MediaInput, kind: MediaKind) {
  const library = readLibrary();
  const exists = library[collection].some((entry) => entry.id === item.id && entry.kind === kind);
  library[collection] = exists
    ? library[collection].filter((entry) => !(entry.id === item.id && entry.kind === kind))
    : [toMediaRecord(item, kind), ...library[collection]];
  writeLibrary(library);
}

export function markAsWatched(item: MediaInput, kind: MediaKind) {
  const library = readLibrary();
  const record = { ...toMediaRecord(item, kind), watchedAt: Date.now() };
  library.history = [record, ...library.history.filter((entry) => !(entry.id === item.id && entry.kind === kind))].slice(0, 100);
  writeLibrary(library);
}

export function removeFromLibrary(collection: keyof LibrarySnapshot, id: number, kind: MediaKind) {
  const library = readLibrary();
  library[collection] = library[collection].filter((entry) => !(entry.id === id && entry.kind === kind));
  writeLibrary(library);
}

export function clearHistory() {
  const library = readLibrary();
  library.history = [];
  writeLibrary(library);
}
