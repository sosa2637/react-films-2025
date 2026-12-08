import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { getAuthErrorMessage } from "../utils/authErrors";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    if (password.length < 6) return setError("Le mot de passe doit contenir au moins 6 caractères.");
    if (password !== confirmation) return setError("Les deux mots de passe ne correspondent pas.");
    setBusy(true);
    try {
      await register(name, email, password);
      setMessage("Votre compte est créé. Un e-mail de vérification vient de vous être envoyé.");
      window.setTimeout(() => navigate("/ma-bobine", { replace: true }), 1200);
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <span className="auth-eyebrow">REJOIGNEZ LA COMMUNAUTÉ</span>
        <h1>Créer votre <em>compte</em></h1>
        <p className="auth-intro">Retrouvez vos favoris et votre collection personnelle sur tous vos appareils.</p>
        <form className="auth-form" onSubmit={handleSubmit}>
          <label>Nom affiché<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Votre nom" autoComplete="name" required /></label>
          <label>Adresse e-mail<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vous@exemple.com" autoComplete="email" required /></label>
          <label>Mot de passe<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="6 caractères minimum" autoComplete="new-password" minLength={6} required /></label>
          <label>Confirmer le mot de passe<input type="password" value={confirmation} onChange={(e) => setConfirmation(e.target.value)} placeholder="Répétez le mot de passe" autoComplete="new-password" required /></label>
          {error && <p className="auth-feedback auth-error" role="alert">{error}</p>}
          {message && <p className="auth-feedback auth-success" role="status">{message}</p>}
          <button className="auth-submit" type="submit" disabled={busy}>{busy ? "Création en cours…" : "Créer mon compte"}</button>
        </form>
        <p className="auth-switch">Vous avez déjà un compte ? <Link to="/login">Se connecter</Link></p>
      </section>
    </main>
  );
}
