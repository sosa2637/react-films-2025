import { useEffect, useState, type FormEvent } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import logo from "../image/logo.png";
import { useAuth } from "../contexts/AuthContext";

const links = [
  { to: "/films", label: "Films" },
  { to: "/films-gratuits", label: "Films gratuits" },
  { to: "/assistant-cinema", label: "Assistant cinéma" },
  { to: "/ma-bobine", label: "Ma Bobine" },
  { to: "/series", label: "Séries" },
  { to: "/actors", label: "Acteurs" },
  { to: "/actualites", label: "Actualités" },
  { to: "/about", label: "À propos" },
  { to: "/contact", label: "Contact" },
];

export default function Header() {
  const [searchTerm, setSearchTerm] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    try { return localStorage.getItem("theme") === "light" ? "light" : "dark"; }
    catch { return "dark"; }
  });
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading, logout } = useAuth();

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try { localStorage.setItem("theme", theme); } catch { /* stockage facultatif */ }
  }, [theme]);

  useEffect(() => { setMenuOpen(false); }, [location.pathname, location.search]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") setMenuOpen(false); };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = searchTerm.trim();
    if (!query) return;
    navigate(`/search?query=${encodeURIComponent(query)}`);
    setSearchTerm("");
  }

  function toggleTheme() { setTheme((current) => current === "dark" ? "light" : "dark"); }

  async function handleLogout() {
    try { await logout(); navigate("/"); }
    catch { /* L'état de connexion reste géré par Firebase. */ }
  }

  const accountControl = user
    ? <><Link to="/ma-bobine" className="header-login">{user.displayName || "Mon compte"}</Link><button type="button" className="header-logout" onClick={handleLogout}>Déconnexion</button></>
    : <Link to="/login" className="header-login">Connexion</Link>;

  return (
    <header className="header-bar">
      <div className="header-bar-left">
        <Link to="/" aria-label="La Bobine — accueil" className="brand-link">
          <img src={logo} alt="La Bobine" className="header-logo" />
          <span className="brand-wordmark">LA <strong>BOBINE</strong></span>
        </Link>
      </div>
      <button type="button" className={`burger ${menuOpen ? "open" : ""}`} aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"} aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuOpen((open) => !open)}>
        <span /><span /><span />
      </button>
      <nav className="header-bar-center" aria-label="Navigation principale">
        {links.map((link) => <NavLink key={link.to} to={link.to} className={({ isActive }) => `menu-btn${isActive ? " active" : ""}`}>{link.label}</NavLink>)}
      </nav>
      <div className="header-bar-right">
        <form className="header-search-form" onSubmit={handleSearch} role="search">
          <input className="search-bar" type="search" placeholder="Rechercher un film..." aria-label="Rechercher un film ou une série" value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} />
          <button className="search-submit" type="submit" aria-label="Lancer la recherche"><span aria-hidden="true">⌕</span></button>
        </form>
        <button className="theme-toggle" type="button" onClick={toggleTheme} aria-label="Changer de thème">{theme === "dark" ? "☀" : "☾"}</button>
        {!loading && accountControl}
      </div>
      <div id="mobile-navigation" className={`mobile-menu ${menuOpen ? "is-open" : ""}`} aria-hidden={!menuOpen}>
        <form className="header-search-form mobile-search" onSubmit={handleSearch} role="search">
          <input className="search-bar" type="search" placeholder="Rechercher..." aria-label="Rechercher un film ou une série" value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} tabIndex={menuOpen ? 0 : -1} />
          <button className="search-submit" type="submit" aria-label="Lancer la recherche" tabIndex={menuOpen ? 0 : -1}>⌕</button>
        </form>
        {links.map((link) => <NavLink key={link.to} to={link.to} tabIndex={menuOpen ? 0 : -1} className={({ isActive }) => `mobile-menu-link${isActive ? " active" : ""}`}>{link.label}</NavLink>)}
        <div className="mobile-menu-actions">
          <button className="theme-toggle" type="button" onClick={toggleTheme} tabIndex={menuOpen ? 0 : -1}>{theme === "dark" ? "☀ Mode clair" : "☾ Mode sombre"}</button>
          {!loading && (user
            ? <><Link to="/ma-bobine" className="header-login" tabIndex={menuOpen ? 0 : -1}>Mon compte</Link><button type="button" className="header-logout" onClick={handleLogout} tabIndex={menuOpen ? 0 : -1}>Déconnexion</button></>
            : <Link to="/login" className="header-login" tabIndex={menuOpen ? 0 : -1}>Connexion</Link>)}
        </div>
      </div>
      {menuOpen && <button className="mobile-menu-backdrop" aria-label="Fermer le menu" onClick={() => setMenuOpen(false)} />}
    </header>
  );
}
