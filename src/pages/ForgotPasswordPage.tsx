import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { getAuthErrorMessage } from "../utils/authErrors";

export default function ForgotPasswordPage() {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setBusy(true);
    try {
      await resetPassword(email);
      setMessage("Si cette adresse correspond à un compte, un lien de réinitialisation vient d'être envoyé.");
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <span className="auth-eyebrow">RÉCUPÉRATION DU COMPTE</span>
        <h1>Mot de passe <em>oublié ?</em></h1>
        <p className="auth-intro">Indiquez l'adresse e-mail associée à votre compte.</p>
        <form className="auth-form" onSubmit={handleSubmit}>
          <label>Adresse e-mail<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vous@exemple.com" autoComplete="email" required /></label>
          {error && <p className="auth-feedback auth-error" role="alert">{error}</p>}
          {message && <p className="auth-feedback auth-success" role="status">{message}</p>}
          <button className="auth-submit" type="submit" disabled={busy}>{busy ? "Envoi…" : "Envoyer le lien"}</button>
        </form>
        <p className="auth-switch"><Link to="/login">Retour à la connexion</Link></p>
      </section>
    </main>
  );
}
