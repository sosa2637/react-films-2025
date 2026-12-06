import { useEffect, useState } from "react";
import { getLibrarySnapshot, type LibrarySnapshot } from "../utils/library";

const CHANGE_EVENT = "la-bobine-library-change";

export function usePersonalLibrary(): LibrarySnapshot {
  const [library, setLibrary] = useState<LibrarySnapshot>(() => getLibrarySnapshot());

  useEffect(() => {
    const refresh = () => setLibrary(getLibrarySnapshot());
    window.addEventListener(CHANGE_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(CHANGE_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  return library;
}
