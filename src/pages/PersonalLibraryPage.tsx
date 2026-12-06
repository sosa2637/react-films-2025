import { Link } from "react-router-dom";
import MediaActions from "../components/MediaActions";
import { usePersonalLibrary } from "../hooks/usePersonalLibrary";
import { clearHistory, removeFromLibrary, type MediaRecord } from "../utils/library";

const imageUrl = (path: string | null) => path ? `https://image.tmdb.org/t/p/w342${path}` : "";

function LibrarySection({ title, eyebrow, items, empty, collection }: {
  title: string;
  eyebrow: string;
  items: MediaRecord[];
  empty: string;
  collection: "favorites" | "watchlist" | "history";
}) {
  if (items.length === 0) {
    return <section className="library-section">{title && <div className="library-section-heading"><span>{eyebrow}</span><h2>{title}</h2></div>}<p className="library-empty">{empty}</p></section>;
  }

  return (
    <section className="library-section">
      {title && <div className="library-section-heading"><span>{eyebrow}</span><h2>{title}</h2><small>{items.length} titre{items.length > 1 ? "s" : ""}</small></div>}
      <div className="library-grid">
        {items.map((item) => (
          <article className="library-card" key={`${item.kind}-${item.id}`}>
            <Link className="library-poster" to={item.kind === "movie" ? `/film/${item.id}` : `/serie/${item.id}`}>
              {item.poster_path ? <img src={imageUrl(item.poster_path)} alt={`Affiche de ${item.title}`} loading="lazy" /> : <span>🎬</span>}
            </Link>
            <div className="library-card-info">
              <span className="library-kind">{item.kind === "movie" ? "FILM" : "SÉRIE"}</span>
              <Link className="library-card-title" to={item.kind === "movie" ? `/film/${item.id}` : `/serie/${item.id}`}>{item.title}</Link>
              {collection === "history" && item.watchedAt && <small>Vu le {new Date(item.watchedAt).toLocaleDateString("fr-FR")}</small>}
              {collection !== "history" && <MediaActions item={item} kind={item.kind} />}
              <button className="library-remove" type="button" onClick={() => removeFromLibrary(collection, item.id, item.kind)}>Retirer</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default function PersonalLibraryPage() {
  const library = usePersonalLibrary();
  const total = library.favorites.length + library.watchlist.length + library.history.length;

  return (
    <main className="personal-library-page">
      <header className="library-hero">
        <span className="library-kicker">VOTRE ESPACE PERSONNEL</span>
        <h1>Ma <em>Bobine</em></h1>
        <p>Retrouvez vos coups de cœur, les titres à découvrir et votre historique.</p>
        <div className="library-stats">
          <div><strong>{library.favorites.length}</strong><span>Favoris</span></div>
          <div><strong>{library.watchlist.length}</strong><span>À voir</span></div>
          <div><strong>{library.history.length}</strong><span>Déjà vus</span></div>
        </div>
      </header>

      {total === 0 && <div className="library-first-use"><span>✦</span><h2>Votre collection commence ici</h2><p>Depuis les fiches de films et de séries, ajoutez vos favoris, préparez votre prochaine séance ou marquez un titre comme vu.</p><Link to="/films">Explorer les films</Link></div>}

      <LibrarySection title="Mes favoris" eyebrow="MES COUPS DE CŒUR" items={library.favorites} empty="Aucun favori pour le moment. Ajoutez vos films et séries préférés depuis le catalogue." collection="favorites" />
      <LibrarySection title="À regarder plus tard" eyebrow="MA LISTE" items={library.watchlist} empty="Votre liste est vide. Gardez ici les titres que vous souhaitez découvrir." collection="watchlist" />
      <div className="library-history-heading">
        <div className="library-section-heading"><span>VOTRE PARCOURS</span><h2>Récemment vus</h2><small>{library.history.length} titre{library.history.length > 1 ? "s" : ""}</small></div>
        {library.history.length > 0 && <button type="button" onClick={clearHistory}>Effacer l’historique</button>}
      </div>
      <LibrarySection title="" eyebrow="" items={library.history} empty="Les titres que vous marquez comme vus apparaîtront ici." collection="history" />
      <p className="library-privacy-note">Votre collection est enregistrée uniquement dans ce navigateur. Elle ne se synchronise pas entre plusieurs appareils.</p>
    </main>
  );
}
