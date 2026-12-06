import { useState, type FormEvent } from "react";

export default function ContactPage() {
  const [sent, setSent] = useState(false);
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") || "").trim();
    const email = String(form.get("email") || "").trim();
    const subject = String(form.get("subject") || "").trim();
    const message = String(form.get("message") || "").trim();
    const body = "Nom : " + name + "\nEmail : " + email + "\n\n" + message;
    window.location.href = "mailto:infoLB@gmail.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    setSent(true);
  }
  return (
    <main className="contact-page">
      <section className="contact-hero"><span className="page-eyebrow">RESTONS EN CONTACT</span><h1>Parlons <em>cinéma.</em></h1><p>Une question, une suggestion ou une idée pour faire évoluer La Bobine ? Écrivez-nous.</p></section>
      <div className="contact-layout">
        <aside className="contact-info-panel"><span className="page-eyebrow">NOUS JOINDRE</span><h2>Une équipe à votre écoute.</h2><p>Nous sommes heureux de recevoir vos retours et suggestions autour de l’expérience La Bobine.</p>
          <a className="contact-info-item" href="mailto:infoLB@gmail.com"><span className="contact-info-icon">✉</span><span><small>ÉCRIVEZ-NOUS</small><strong>infoLB@gmail.com</strong></span></a>
          <a className="contact-info-item" href="tel:+14183232342"><span className="contact-info-icon">↗</span><span><small>APPELEZ-NOUS</small><strong>+1 (418) 323-2342</strong></span></a>
          <div className="contact-note">Chaque message contribue à améliorer votre expérience de découverte.</div>
        </aside>
        <form className="contact-form-card" onSubmit={handleSubmit}>
          <div className="contact-form-heading"><span className="page-eyebrow">VOTRE MESSAGE</span><h2>Envoyez-nous un mot</h2></div>
          <div className="contact-form-row"><label>Nom complet<input name="name" type="text" placeholder="Votre nom" autoComplete="name" required /></label><label>Adresse e-mail<input name="email" type="email" placeholder="vous@exemple.com" autoComplete="email" required /></label></div>
          <label>Sujet<input name="subject" type="text" placeholder="L’objet de votre message" required /></label>
          <label>Message<textarea name="message" rows={6} placeholder="Dites-nous tout..." required /></label>
          <button className="contact-submit" type="submit">Préparer mon message <span>↗</span></button>
          {sent && <p className="contact-form-feedback" role="status">Votre logiciel de messagerie devrait s’ouvrir avec le message prérempli. Envoyez-le depuis celui-ci.</p>}
          <small className="contact-form-privacy">Ce formulaire ouvre votre logiciel de messagerie. Aucun message n’est envoyé ni stocké sur le site.</small>
        </form>
      </div>
    </main>
  );
}