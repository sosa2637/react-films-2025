import { useMemo, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { searchMulti } from "../api/tmdb";
import { usePersonalLibrary } from "../hooks/usePersonalLibrary";
import MediaActions from "../components/MediaActions";

type Result = {
  id: number;
  media_type?: "movie" | "tv" | "person";
  title?: string;
  name?: string;
  overview?: string;
  poster_path?: string | null;
  vote_average?: number;
  release_date?: string;
  first_air_date?: string;
};

const imageUrl = (path?: string | null) => path ? `https://image.tmdb.org/t/p/w500${path}` : "";

const suggestions = [
  "Un thriller psychologique plein de suspense",
  "Une comédie légère pour me détendre",
  "Un film de science-fiction spectaculaire",
  "Une série policière captivante",
];

function explainMatch(query: string, item: Result) {
  const words = query.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((word) => word.length > 3);
  const text = `${item.title || item.name || ""} ${item.overview || ""}`.toLowerCase();
  const matched = words.filter((word) => text.includes(word));
  return matched.length ? "Des éléments correspondent à votre recherche." : "Une suggestion à explorer selon votre demande.";
}

export default function CineAssistantPage() {
  const navigate = useNavigate();
  const library = usePersonalLibrary();
  const [prompt, setPrompt] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [submittedPrompt, setSubmittedPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const tasteSummary = useMemo(() => {
    const saved = [...library.favorites, ...library.history].slice(0, 5);
    return saved.length ? saved.map((item) => item.title).slice(0, 3) : [];
  }, [library.favorites, library.history]);

  async function askAssistant(event?: FormEvent<HTMLFormElement>, value = prompt) {
    event?.preventDefault();
    const query = value.trim();
    if (!query) return;
    setPrompt(query);
    setSubmittedPrompt(query);
    setLoading(true);
    setError("");
    try {
      const found = await searchMulti(query);
      const clean = (Array.isArray(found) ? found : [])
        .filter((item: Result) => (item.media_type === "movie" || item.media_type === "tv") && (item.title || item.name))
        .slice(0, 12);
      setResults(clean);
      if (!clean.length) setError("Aucun résultat ne correspond exactement à cette recherche. Essayez un autre genre, une ambiance ou un titre.");
    } catch {
      setResults([]);
      setError("Le service de recherche est momentanément indisponible. Réessayez dans quelques instants.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="cine-assistant-page">
      <section className="cine-assistant-hero">
        <span className="cine-assistant-kicker">LA BOBINE · VOTRE COMPAGNON CINÉMA</span>
        <h1>Et si on trouvait<br /><em>votre prochain film ?</em></h1>
        <p>Décrivez une ambiance, un genre, une histoire ou votre envie du moment. L'assistant explore le catalogue pour vous proposer des films et des séries.</p>
        {tasteSummary.length > 0 && (
          <div className="cine-taste-note">
            <span>VOTRE BIBLIOTHÈQUE</span>
            <p>Vos derniers coups de cœur : {tasteSummary.join(" · ")}</p>
          </div>
        )}
        <form className="cine-assistant-form" onSubmit={(event) => askAssistant(event)}>
          <label className="sr-only" htmlFor="cine-prompt">Décrivez le film ou la série que vous cherchez</label>
          <input id="cine-prompt" value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder="Ex. : un film mystérieux avec une fin surprenante…" maxLength={180} />
          <button type="submit" disabled={loading || !prompt.trim()}>{loading ? "Recherche…" : "Trouver pour moi"} <span>↗</span></button>
        </form>
        <div className="cine-suggestions" aria-label="Exemples de recherches">
          {suggestions.map((item) => <button type="button" key={item} onClick={() => { setPrompt(item); void askAssistant(undefined, item); }}>{item}</button>)}
        </div>
      </section>

      <section className="cine-assistant-results">
        <div className="cine-assistant-heading">
          <div><span className="cine-assistant-kicker">SÉLECTION CINÉMA</span><h2>{submittedPrompt ? "Voici quelques pistes" : "Comment ça marche ?"}</h2></div>
          {results.length > 0 && <span>{results.length} suggestions</span>}
        </div>
        {!submittedPrompt ? (
          <div className="cine-assistant-how">
            <article><strong>01</strong><h3>Décrivez votre envie</h3><p>Un genre, une époque, une émotion ou même quelques mots sur une histoire.</p></article>
            <article><strong>02</strong><h3>Explorez les résultats</h3><p>Les films et séries sont recherchés dans le catalogue TMDB.</p></article>
            <article><strong>03</strong><h3>Gardez vos découvertes</h3><p>Ajoutez vos trouvailles à vos favoris ou à votre liste personnelle.</p></article>
          </div>
        ) : loading ? (
          <div className="cine-assistant-state" role="status">Exploration du catalogue en cours…</div>
        ) : error ? (
          <div className="cine-assistant-state">{error}</div>
        ) : (
          <div className="cine-assistant-grid">
            {results.map((item) => {
              const kind = item.media_type === "tv" ? "tv" : "movie";
              const title = item.title || item.name || "Titre indisponible";
              return (
                <article className="cine-result-card" key={`${kind}-${item.id}`}>
                  <button type="button" className="cine-result-poster" onClick={() => navigate(kind === "tv" ? `/serie/${item.id}` : `/film/${item.id}`)} aria-label={`Découvrir ${title}`}>
                    {item.poster_path ? <img src={imageUrl(item.poster_path)} alt={`Affiche de ${title}`} loading="lazy" /> : <span>🎬</span>}
                    <span className="cine-result-open">Découvrir ↗</span>
                  </button>
                  <div className="cine-result-copy">
                    <div className="cine-result-meta"><span>{kind === "tv" ? "SÉRIE" : "FILM"}</span>{item.vote_average ? <span>★ {item.vote_average.toFixed(1)}</span> : null}</div>
                    <h3>{title}</h3>
                    <p>{item.overview || explainMatch(submittedPrompt, item)}</p>
                    <MediaActions item={item} kind={kind} />
                  </div>
                </article>
              );
            })}
          </div>
        )}
        <p className="cine-assistant-disclaimer">Les suggestions proviennent du catalogue TMDB. Cette première version utilise la recherche et les préférences enregistrées dans votre bibliothèque ; elle ne prétend pas générer des réponses par un modèle d'IA externe.</p>
      </section>
    </main>
  );
}
