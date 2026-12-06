import { Link } from "react-router-dom";

export default function AboutPage() {
  return (
    <main className="about-page about-page-modern">
      <section className="about-hero"><span className="page-eyebrow">L’HISTOIRE DE LA BOBINE</span><h1>Le cinéma, <em>sans frontières.</em></h1><p>Une seule destination pour explorer les films, retrouver les séries qui vous passionnent et découvrir de nouvelles histoires.</p><div className="about-hero-actions"><Link to="/films" className="about-primary-cta">Explorer le catalogue <span>→</span></Link><Link to="/films-gratuits" className="about-secondary-cta">Films gratuits</Link></div></section>
      <section className="about-intro-grid"><div><span className="page-eyebrow">NOTRE VISION</span><h2>Une passion commune. Des milliers d’histoires.</h2></div><p>La Bobine est un projet de découverte cinématographique conçu pour rendre l’exploration plus simple, agréable et immersive. Parcourez les fiches de films et de séries, découvrez les talents et suivez les actualités du septième art.</p></section>
      <section className="about-feature-grid">
        <article className="about-feature-card"><span>01</span><div className="about-feature-icon">▣</div><h3>Explorer</h3><p>Parcourez les films et séries, consultez les informations et laissez-vous guider vers votre prochain visionnage.</p></article>
        <article className="about-feature-card"><span>02</span><div className="about-feature-icon">✦</div><h3>Organiser</h3><p>Gardez vos favoris, votre liste à voir et votre historique dans votre espace Ma Bobine.</p></article>
        <article className="about-feature-card"><span>03</span><div className="about-feature-icon">▶</div><h3>Découvrir</h3><p>Retrouvez des bandes-annonces et une sélection de films gratuits issus d’archives ouvertes.</p></article>
      </section>
      <section className="about-credits"><div><span className="page-eyebrow">CRÉDITS & TRANSPARENCE</span><h2>Les sources qui donnent vie au catalogue.</h2><p>La Bobine s’appuie sur des services externes pour enrichir ses contenus. Les marques et services cités restent la propriété de leurs détenteurs respectifs.</p></div>
        <div className="about-credit-list"><a href="https://www.themoviedb.org/" target="_blank" rel="noopener noreferrer"><strong>The Movie Database (TMDb)</strong><span>Informations sur les films, séries et personnes ↗</span></a><a href="https://archive.org/" target="_blank" rel="noopener noreferrer"><strong>Internet Archive</strong><span>Archives vidéo et films accessibles librement ↗</span></a><a href="https://news.google.com/" target="_blank" rel="noopener noreferrer"><strong>Google Actualités</strong><span>Flux RSS d’actualités cinéma ↗</span></a></div>
        <p className="about-api-disclaimer">This product uses the TMDB API but is not endorsed or certified by TMDB. Les licences des films d’archives sont déclarées par les déposants et doivent être vérifiées sur les fiches originales.</p>
      </section>
      <section className="about-contact-cta"><div><span className="page-eyebrow">UNE QUESTION ?</span><h2>Votre avis compte.</h2><p>Une suggestion ou une remarque ? Nous serons ravis de vous lire.</p></div><Link to="/contact">Nous contacter <span>↗</span></Link></section>
    </main>
  );
}