import { usePersonalLibrary } from "../hooks/usePersonalLibrary";
import { markAsWatched, toggleLibraryCollection, type MediaInput, type MediaKind } from "../utils/library";

type Props = { item: MediaInput; kind: MediaKind };

export default function MediaActions({ item, kind }: Props) {
  const library = usePersonalLibrary();
  const isFavorite = library.favorites.some((entry) => entry.id === item.id && entry.kind === kind);
  const isPlanned = library.watchlist.some((entry) => entry.id === item.id && entry.kind === kind);
  const isWatched = library.history.some((entry) => entry.id === item.id && entry.kind === kind);

  return (
    <div className="library-actions" aria-label={`Actions pour ${item.title || item.name || "ce titre"}`}>
      <button
        type="button"
        className={`library-action${isFavorite ? " is-active" : ""}`}
        aria-pressed={isFavorite}
        onClick={() => toggleLibraryCollection("favorites", item, kind)}
        title={isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}
      >
        <span aria-hidden="true">{isFavorite ? "♥" : "♡"}</span>
        <span>{isFavorite ? "Favori" : "Favoris"}</span>
      </button>
      <button
        type="button"
        className={`library-action${isPlanned ? " is-active" : ""}`}
        aria-pressed={isPlanned}
        onClick={() => toggleLibraryCollection("watchlist", item, kind)}
        title={isPlanned ? "Retirer de ma liste" : "Ajouter à ma liste"}
      >
        <span aria-hidden="true">＋</span>
        <span>{isPlanned ? "À voir" : "Ma liste"}</span>
      </button>
      <button
        type="button"
        className={`library-action${isWatched ? " is-active" : ""}`}
        aria-pressed={isWatched}
        onClick={() => markAsWatched(item, kind)}
        title="Marquer comme vu"
      >
        <span aria-hidden="true">✓</span>
        <span>{isWatched ? "Vu" : "Marquer vu"}</span>
      </button>
    </div>
  );
}
