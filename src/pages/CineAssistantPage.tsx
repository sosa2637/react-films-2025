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

type AssistantResponse = {
  message: string;
  searchQueries: string[];
};

const imageUrl = (path?: string | null) => path ? `https://image.tmdb.org/t/p/w500${path}` : "";

const suggestions = [
  "Un thriller psychologique avec une fin surprenante",
  "Une comédie intelligente et légère pour ce soir",
  "Un film de science-fiction spectaculaire",
  "Une série policière sombre avec beaucoup de suspense",
];

export default function CineAssistantPage() {
  const navigate = useNavigate();
  const library = usePersonalLibrary();
  const [prompt, setPrompt] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [submittedPrompt, setSubmittedPrompt] = useState("");
  const [assistantMessage, setAssistantMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const tasteSummary = useMemo(() => {
    const saved = [...library.favorites, ...library.history];
    return [...new Set(saved.map((item) => item.title).filter(Boolean))].slice(0, 8);
  }, [library.favorites, library.history]);

  async function askAssistant(event?: FormEvent<HTMLFormElement>, value = prompt) {
    event?.preventDefault();
    const query = value.trim();
    if (!query || loading) return;
    setPrompt(query);
    setSubmittedPrompt(query);
    setAssistantMessage("");
    setResults([]);
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/cine-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: query, taste: tasteSummary }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Le conseiller cinéma est indisponible.");

      const ai = data as AssistantResponse;
      setAssistantMessage(ai.message);
      const queries = (ai.searchQueries || []).filter(Boolean).slice(0, 3);
      const searches = await Promise.all(queries.map((term) => searchMulti(term)));
      const unique = new Map<string, Result>();
      searches.flat().forEach((item: Result) => {
        if ((item.media_type === "movie" || item.media_type === "tv") && (item.title || item.name)) {
          unique.set(`${item.media_type}-${item.id}`, item);
        }
      });
      setResults([...unique.values()].sort((a, b) => (b.vote_average || 0) - (a.vote_average || 0)).slice(0, 12));
      if (!unique.size) setError("L'IA a bien compris votre demande, mais TMDB n'a pas retourné de titre exploitable. Essayez une autre description.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue. Réessayez.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="cine-assistant-page">
      <section className="cine-assistant-hero">
        <span className="cine-assistant-kicker">LA BOBINE · CONSEILLER CINÉMA IA</span>
        <h1>Votre prochain coup<br /><em>de cœur se trouve ici.</em></h1>
        <p>Parlez-lui comme à un ami cinéphile : humeur, histoire, acteurs, rythme ou genres que vous aimez. L'IA vous répond et affine une sélection issue de TMDB.</p>
        {tasteSummary.length > 0 && (
          <div className="cine-taste-note">
            <span>VOS GOÛTS CINÉMA</span>
            <p>Quelques œuvres de votre bibliothèque : {tasteSummary.slice(0, 5).join(" · ")}</p>
          </div>
        )}
        <form className="cine-assistant-form" onSubmit={(event) => askAssistant(event)}>
          <label className="sr-only" htmlFor="cine-prompt">Décrivez le film ou la série que vous cherchez</label>
          <input id="cine-prompt" value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder="Ex. : surprends-moi avec un film intense et intelligent…" maxLength={500} />
          <button type="submit" disabled={loading || !prompt.trim()}>{loading ? "Réflexion…" : "Trouver mon film"} <span>↗</span></button>
        </form>
        <div className="cine-suggestions" aria-label="Exemples de recherches">
          {suggestions.map((item) => <button type="button" key={item} disabled={loading} onClick={() => { setPrompt(item); void askAssistant(undefined, item); }}>{item}</button>)}
        </div>
      </section>

      <section className="cine-assistant-results">
        <div className="cine-assistant-heading">
          <div><span className="cine-assistant-kicker">VOTRE SÉLECTION PERSONNALISÉE</span><h2>{submittedPrompt ? "La recommandation du conseiller" : "Un conseiller qui vous écoute"}</h2></div>
          {results.length > 0 && <span>{results.length} suggestions</span>}
        </div>
        {loading ? (
          <div className="cine-assistant-state" role="status">Votre conseiller analyse votre envie et explore le catalogue…</div>
        ) : error ? (
          <div className="cine-assistant-state" role="alert">{error}</div>
        ) : assistantMessage ? (
          <>
            <div className="cine-ai-response">
              <span className="cine-assistant-kicker">LE CONSEIL DE LA BOBINE</span>
              <p>{assistantMessage}</p>
            </div>
            {results.length > 0 && (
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
                        <p>{item.overview || "Découvrez cette œuvre dans La Bobine."}</p>
                        <MediaActions item={item} kind={kind} />
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          <div className="cine-assistant-how">
            <article><strong>01</strong><h3>Exprimez votre envie</h3><p>Une émotion, une intrigue, un acteur ou un genre : écrivez librement.</p></article>
            <article><strong>02</strong><h3>Discutez avec l'IA</h3><p>Le conseiller interprète votre demande et tient compte de votre bibliothèque.</p></article>
            <article><strong>03</strong><h3>Découvrez et sauvegardez</h3><p>Explorez les résultats TMDB et ajoutez vos découvertes à votre collection.</p></article>
          </div>
        )}
        <p className="cine-assistant-disclaimer">Les conseils sont générés par OpenAI. Les fiches, affiches et informations des œuvres proviennent de TMDB. Les suggestions ne garantissent pas leur disponibilité sur une plateforme de streaming.</p>
      </section>
    </main>
  );
}
