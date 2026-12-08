import { useEffect, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { getAuthErrorMessage } from "../utils/authErrors";

export default function LoginPage() {
  const { login, user } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const destination = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || "/ma-bobine";

  useEffect(() => {
    if (user) navigate(destination, { replace: true });
  }, [user, destination, navigate]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(email, password);
      navigate(destination, { replace: true });
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <span className="auth-eyebrow">HEUREUX DE VOUS REVOIR</span>
        <h1>Votre cinéma, <em>à vous.</em></h1>
        <p className="auth-intro">Connectez-vous pour retrouver votre collection personnelle et vos découvertes.</p>
        <form onSubmit={handleSubmit} className="auth-form">
          <label>Adresse e-mail<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vous@exemple.com" autoComplete="email" required /></label>
          <label>Mot de passe<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Votre mot de passe" autoComplete="current-password" required /></label>
          {error && <p className="auth-feedback auth-error" role="alert">{error}</p>}
          <div className="auth-form-meta"><Link to="/forgot-password">Mot de passe oublié ?</Link></div>
          <button type="submit" className="auth-submit" disabled={busy}>{busy ? "Connexion…" : "Se connecter"}</button>
        </form>
        <p className="auth-switch">Pas encore de compte ? <Link to="/register">Créer un compte</Link></p>
      </section>
    </main>
  );
}
