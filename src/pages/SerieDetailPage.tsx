import { useCallback, useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import TrailerPlayer from "../components/TrailerPlayer";

const apiKey = import.meta.env.VITE_TMDB_API_KEY;

function chooseTrailer(videos: any[] = []) {
  const candidates = videos.filter((video) => video.site === "YouTube" && ["Trailer", "Teaser"].includes(video.type));
  return candidates.sort((a, b) => {
    const score = (video: any) =>
      (video.type === "Trailer" ? 4 : 0) +
      (video.iso_639_1 === "fr" ? 3 : video.iso_639_1 === "en" ? 2 : 0) +
      (video.official ? 1 : 0);
    return score(b) - score(a);
  })[0];
}

export default function SerieDetailPage() {
  const { id } = useParams();
  const [serie, setSerie] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [trailerOpen, setTrailerOpen] = useState(false);

  const closeTrailer = useCallback(() => setTrailerOpen(false), []);

  useEffect(() => {
    window.scrollTo(0, 0);
    setLoading(true);
    setError("");
    setSerie(null);
    setTrailerOpen(false);

    fetch(`https://api.themoviedb.org/3/tv/${id}?api_key=${apiKey}&language=fr-FR&append_to_response=videos`)
      .then((res) => {
        if (!res.ok) throw new Error("Impossible de récupérer les informations de la série.");
        return res.json();
      })
      .then((data) => {
        if (data.success === false) throw new Error("Cette série est introuvable.");
        setSerie(data);
      })
      .catch((err) => setError(err.message || "Une erreur est survenue."))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <main className="detail-loading"><span className="detail-loader" />Chargement de la série...</main>;
  if (error || !serie) return <main className="detail-error"><h1>Série indisponible</h1><p>{error || "Les informations de cette série ne sont pas disponibles."}</p></main>;

  const trailer = chooseTrailer(serie.videos?.results);
  const year = serie.first_air_date ? serie.first_air_date.slice(0, 4) : "Date inconnue";

  return (
    <main className="cinema-detail-page fade-in">
      <div className="cinema-detail-backdrop" style={{ backgroundImage: serie.backdrop_path ? `url(https://image.tmdb.org/t/p/original${serie.backdrop_path})` : undefined }} />
      <div className="cinema-detail-shade" />
      <section className="cinema-detail-content">
        <div className="cinema-detail-poster-wrap">
          {serie.poster_path ? <img src={`https://image.tmdb.org/t/p/w500${serie.poster_path}`} className="cinema-detail-poster" alt={`Affiche de ${serie.name}`} /> : <div className="cinema-poster-fallback">LA BOBINE</div>}
          <span className="cinema-poster-caption">SÉRIE</span>
        </div>
        <div className="cinema-detail-copy">
          <span className="cinema-detail-kicker">SÉRIE • {year}</span>
          <h1 className="cinema-detail-title">{serie.name}</h1>
          {serie.tagline && <p className="cinema-detail-tagline">« {serie.tagline} »</p>}
          <div className="cinema-detail-meta">
            <span className="cinema-rating">★ {Number(serie.vote_average || 0).toFixed(1)}<small>/10</small></span>
            <span>{serie.number_of_seasons} saison(s)</span>
            <span>{serie.number_of_episodes} épisodes</span>
            {serie.genres?.slice(0, 3).map((genre: any) => <span key={genre.id}>{genre.name}</span>)}
          </div>
          <h2 className="cinema-detail-section-title">Synopsis</h2>
          <p className="cinema-detail-overview">{serie.overview || "Aucun synopsis n’est disponible pour le moment."}</p>
          <div className="cinema-detail-actions">
            {trailer ? (
              <button className="cinema-trailer-button" type="button" onClick={() => setTrailerOpen(true)}>
                <span aria-hidden="true">▶</span> Voir la bande-annonce
              </button>
            ) : (
              <span className="cinema-no-trailer">Bande-annonce non disponible</span>
            )}
            <Link to={`/serie/${id}/saisons`} className="cinema-seasons-button">Explorer les saisons <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>
      {trailerOpen && trailer && <TrailerPlayer videoKey={trailer.key} title={serie.name} onClose={closeTrailer} />}
    </main>
  );
}
