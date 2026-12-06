import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getTop10, getPopularMovies, getTrendingSeries, getHeroMovie } from "../api/tmdb";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import MediaActions from "../components/MediaActions";

type MediaItem = {
  id: number;
  title?: string;
  name?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  vote_average?: number;
};

const imageUrl = (path?: string | null, size = "w500") =>
  path ? `https://image.tmdb.org/t/p/${size}${path}` : "";

function MediaCard({ item, isSeries = false, onSelect }: {
  item: MediaItem;
  isSeries?: boolean;
  onSelect: () => void;
}) {
  const title = item.title || item.name || "Titre indisponible";
  return (
    <button type="button" className="movie-card modern-media-card" onClick={onSelect}>
      <span className="media-poster-wrap">
        {item.poster_path ? (
          <img src={imageUrl(item.poster_path)} alt={`Affiche de ${title}`} loading="lazy" />
        ) : (
          <span className="poster-placeholder" aria-label="Affiche indisponible">🎬</span>
        )}
        {typeof item.vote_average === "number" && item.vote_average > 0 && (
          <span className="media-rating">★ {item.vote_average.toFixed(1)}</span>
        )}
        <span className="media-card-overlay"><span>Découvrir</span></span>
      </span>
      <span className="movie-title">{title}</span>
      <span className="media-type">{isSeries ? "Série" : "Film"}</span>
    </button>
  );
}

function SectionHeading({ eyebrow, title, link }: { eyebrow: string; title: string; link?: string }) {
  const navigate = useNavigate();
  return (
    <div className="home-section-heading">
      <div><span className="section-eyebrow">{eyebrow}</span><h2>{title}</h2></div>
      {link && <button type="button" className="text-link" onClick={() => navigate(link)}>Tout explorer <span>↗</span></button>}
    </div>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  const [hero, setHero] = useState<MediaItem | null>(null);
  const [topFilms, setTopFilms] = useState<MediaItem[]>([]);
  const [popularMovies, setPopularMovies] = useState<MediaItem[]>([]);
  const [trendingSeries, setTrendingSeries] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadAll() {
      setLoading(true);
      setLoadError(false);
      try {
        const [heroMovie, top, popular, series] = await Promise.all([
          getHeroMovie(), getTop10(), getPopularMovies(), getTrendingSeries(),
        ]);
        if (!active) return;
        setHero(heroMovie || null);
        setTopFilms(Array.isArray(top) ? top : []);
        setPopularMovies(Array.isArray(popular) ? popular : []);
        setTrendingSeries(Array.isArray(series) ? series : []);
      } catch {
        if (active) setLoadError(true);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadAll();
    return () => { active = false; };
  }, []);

  const heroTitle = hero?.title || hero?.name || "Le cinéma, à portée de clic";
  const heroPath = hero?.backdrop_path ? imageUrl(hero.backdrop_path, "original") : "";

  return (
    <main className="home-container modern-home">
      <section className={`hero-banner modern-hero${heroPath ? "" : " hero-fallback"}`} style={heroPath ? { backgroundImage: `url(${heroPath})` } : undefined}>
        <div className="hero-vignette" />
        <div className="hero-overlay">
          <span className="hero-kicker"><span className="live-dot" /> VOTRE UNIVERS CINÉMA</span>
          <h1 className="hero-title">{heroTitle}</h1>
          <p className="hero-overview">{hero?.overview || "Explorez les films, les séries et les talents qui font vibrer le grand écran."}</p>
          <div className="hero-actions">
            {hero && <><button className="hero-btn" onClick={() => navigate(`/film/${hero.id}`)}>Découvrir le film <span>→</span></button><MediaActions item={hero} kind="movie" /></> }
            <button className="hero-secondary-btn" onClick={() => navigate("/films")}>Explorer le catalogue</button>
          </div>
        </div>
        <span className="hero-index">01 <i /> 04</span>
      </section>

      {loadError && <div className="home-error" role="status">Certaines données ne sont pas disponibles. Vérifie ta connexion puis actualise la page.</div>}

      <section className="home-section">
        <SectionHeading eyebrow="LE CLASSEMENT DU MOMENT" title="Le top de la semaine" link="/films" />
        {loading ? <div className="media-skeleton-row">{Array.from({ length: 5 }, (_, index) => <div className="media-skeleton" key={index} />)}</div> : (
          <Swiper
            modules={[Navigation, Pagination, Autoplay]}
            spaceBetween={18}
            slidesPerView={5}
            navigation
            pagination={{ clickable: true }}
            autoplay={{ delay: 4200, disableOnInteraction: true }}
            breakpoints={{ 320: { slidesPerView: 2 }, 480: { slidesPerView: 2 }, 768: { slidesPerView: 3 }, 1024: { slidesPerView: 4 }, 1280: { slidesPerView: 5 } }}
            className="swiper-top10 modern-swiper"
          >
            {topFilms.slice(0, 10).map((film, index) => (
              <SwiperSlide key={film.id}>
                <div className="ranked-media">
                  <span className="rank-number">{String(index + 1).padStart(2, "0")}</span>
                  <><MediaCard item={film} onSelect={() => navigate(`/film/${film.id}`)} /><MediaActions item={film} kind="movie" /></>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        )}
        {!loading && topFilms.length === 0 && <p className="empty-state">Le classement sera bientôt disponible.</p>}
      </section>

      <section className="home-section">
        <SectionHeading eyebrow="À NE PAS MANQUER" title="À la une" link="/films" />
        {loading ? <div className="media-skeleton-grid">{Array.from({ length: 6 }, (_, index) => <div className="media-skeleton" key={index} />)}</div> : (
          <div className="movies-grid modern-movies-grid">
            {popularMovies.slice(0, 6).map((film) => <div className="media-card-with-actions" key={film.id}><MediaCard item={film} onSelect={() => navigate(`/film/${film.id}`)} /><MediaActions item={film} kind="movie" /></div>)}
          </div>
        )}
      </section>

      <section className="home-section">
        <SectionHeading eyebrow="LES PLUS REGARDÉES" title="Séries tendances" link="/series" />
        {loading ? <div className="media-skeleton-grid">{Array.from({ length: 6 }, (_, index) => <div className="media-skeleton" key={index} />)}</div> : (
          <div className="movies-grid modern-movies-grid">
            {trendingSeries.slice(0, 6).map((serie) => <div className="media-card-with-actions" key={serie.id}><MediaCard item={serie} isSeries onSelect={() => navigate(`/serie/${serie.id}`)} /><MediaActions item={serie} kind="tv" /></div>)}
          </div>
        )}
      </section>
    </main>
  );
}
