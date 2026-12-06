import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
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

export default function FilmDetailPage() {
  const { id } = useParams();
  const [film, setFilm] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [trailerOpen, setTrailerOpen] = useState(false);

  const closeTrailer = useCallback(() => setTrailerOpen(false), []);

  useEffect(() => {
    window.scrollTo(0, 0);
    setLoading(true);
    setError("");
    setFilm(null);
    setTrailerOpen(false);

    fetch(`https://api.themoviedb.org/3/movie/${id}?api_key=${apiKey}&language=fr-FR&append_to_response=videos`)
      .then((res) => {
        if (!res.ok) throw new Error("Impossible de récupérer les informations du film.");
        return res.json();
      })
      .then((data) => {
        if (data.success === false) throw new Error("Ce film est introuvable.");
        setFilm(data);
      })
      .catch((err) => setError(err.message || "Une erreur est survenue."))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <main className="detail-loading"><span className="detail-loader" />Chargement du film...</main>;
  if (error || !film) return <main className="detail-error"><h1>Film indisponible</h1><p>{error || "Les informations de ce film ne sont pas disponibles."}</p></main>;

  const trailer = chooseTrailer(film.videos?.results);
  const year = film.release_date ? film.release_date.slice(0, 4) : "Date inconnue";

  return (
    <main className="cinema-detail-page fade-in">
      <div className="cinema-detail-backdrop" style={{ backgroundImage: film.backdrop_path ? `url(https://image.tmdb.org/t/p/original${film.backdrop_path})` : undefined }} />
      <div className="cinema-detail-shade" />
      <section className="cinema-detail-content">
        <div className="cinema-detail-poster-wrap">
          {film.poster_path ? <img src={`https://image.tmdb.org/t/p/w500${film.poster_path}`} className="cinema-detail-poster" alt={`Affiche de ${film.title}`} /> : <div className="cinema-poster-fallback">LA BOBINE</div>}
          <span className="cinema-poster-caption">À L’AFFICHE</span>
        </div>
        <div className="cinema-detail-copy">
          <span className="cinema-detail-kicker">CINÉMA • {year}</span>
          <h1 className="cinema-detail-title">{film.title}</h1>
          {film.tagline && <p className="cinema-detail-tagline">« {film.tagline} »</p>}
          <div className="cinema-detail-meta">
            <span className="cinema-rating">★ {Number(film.vote_average || 0).toFixed(1)}<small>/10</small></span>
            <span>{film.runtime ? `${film.runtime} min` : "Durée inconnue"}</span>
            {film.genres?.slice(0, 3).map((genre: any) => <span key={genre.id}>{genre.name}</span>)}
          </div>
          <h2 className="cinema-detail-section-title">Synopsis</h2>
          <p className="cinema-detail-overview">{film.overview || "Aucun synopsis n’est disponible pour le moment."}</p>
          <div className="cinema-detail-actions">
            {trailer ? (
              <button className="cinema-trailer-button" type="button" onClick={() => setTrailerOpen(true)}>
                <span aria-hidden="true">▶</span> Voir la bande-annonce
              </button>
            ) : (
              <span className="cinema-no-trailer">Bande-annonce non disponible</span>
            )}
            <span className="cinema-release-date">Sortie : {film.release_date || "Non communiquée"}</span>
          </div>
        </div>
      </section>
      {trailerOpen && trailer && <TrailerPlayer videoKey={trailer.key} title={film.title} onClose={closeTrailer} />}
    </main>
  );
}
