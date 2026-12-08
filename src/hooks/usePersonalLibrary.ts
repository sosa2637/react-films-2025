import { useEffect, useState } from "react";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useAuth } from "../contexts/AuthContext";
import {
  getLibrarySnapshot,
  replaceLibrarySnapshot,
  type LibrarySnapshot,
} from "../utils/library";

const CHANGE_EVENT = "la-bobine-library-change";

export function usePersonalLibrary(): LibrarySnapshot {
  const { user } = useAuth();
  const [library, setLibrary] = useState<LibrarySnapshot>(() => getLibrarySnapshot());

  useEffect(() => {
    if (!user) {
      setLibrary(getLibrarySnapshot());
      const refresh = () => setLibrary(getLibrarySnapshot());
      window.addEventListener(CHANGE_EVENT, refresh);
      window.addEventListener("storage", refresh);
      return () => {
        window.removeEventListener(CHANGE_EVENT, refresh);
        window.removeEventListener("storage", refresh);
      };
    }

    const libraryRef = doc(db, "users", user.uid, "library", "snapshot");
    const unsubscribe = onSnapshot(libraryRef, async (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        const nextLibrary: LibrarySnapshot = {
          favorites: Array.isArray(data.favorites) ? data.favorites : [],
          watchlist: Array.isArray(data.watchlist) ? data.watchlist : [],
          history: Array.isArray(data.history) ? data.history : [],
        };
        replaceLibrarySnapshot(nextLibrary);
        setLibrary(nextLibrary);
        return;
      }

      // Première connexion : importer la collection locale sans écraser un document existant.
      const localLibrary = getLibrarySnapshot();
      try {
        await setDoc(libraryRef, { ...localLibrary, updatedAt: Date.now() }, { merge: false });
        setLibrary(localLibrary);
      } catch (error) {
        console.error("Impossible d'initialiser la bibliothèque Firestore :", error);
        setLibrary(localLibrary);
      }
    }, (error) => {
      console.error("Erreur de synchronisation Firestore :", error);
      setLibrary(getLibrarySnapshot());
    });

    return unsubscribe;
  }, [user]);

  return library;
}
