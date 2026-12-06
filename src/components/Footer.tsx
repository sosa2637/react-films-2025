import { Link } from "react-router-dom";
import logo from "../image/logo.png";

export default function Footer() {
  return (
    <footer className="footer footer-modern">
      <div className="footer-main">
        <div className="footer-brand">
          <Link to="/" className="footer-brand-link" aria-label="La Bobine, accueil"><img src={logo} alt="" /><span>LA <strong>BOBINE</strong></span></Link>
          <p>Le plaisir de découvrir, explorer et partager le cinéma. Votre prochaine histoire commence ici.</p>
          <span className="footer-brand-tag">LE CINÉMA EN UN SEUL ENDROIT</span>
        </div>
        <div className="footer-column"><h3>Explorer</h3><Link to="/films">Films</Link><Link to="/films-gratuits">Films gratuits</Link><Link to="/series">Séries</Link><Link to="/actors">Acteurs</Link></div>
        <div className="footer-column"><h3>La Bobine</h3><Link to="/actualites">Actualités</Link><Link to="/ma-bobine">Ma Bobine</Link><Link to="/about">À propos</Link><Link to="/contact">Contact</Link></div>
        <div className="footer-column footer-contact-column"><h3>Une question ?</h3><p>Nous sommes à l’écoute de vos idées et suggestions.</p><a href="mailto:infoLB@gmail.com">infoLB@gmail.com ↗</a><a href="tel:+14183232342">+1 (418) 323-2342</a><Link className="footer-contact-cta" to="/contact">Nous écrire <span>→</span></Link></div>
      </div>
      <div className="footer-bottom footer-bottom-modern"><span>© {new Date().getFullYear()} La Bobine. Tous droits réservés.</span><div><Link to="/about">Crédits & sources</Link><Link to="/contact">Nous contacter</Link></div><span className="footer-tmdb-note">Données cinéma : TMDb · Archives : Internet Archive</span></div>
    </footer>
  );
}