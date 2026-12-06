import { useEffect } from "react";

type TrailerPlayerProps = {
  videoKey: string;
  title: string;
  onClose: () => void;
};

export default function TrailerPlayer({ videoKey, title, onClose }: TrailerPlayerProps) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div className="trailer-modal" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="trailer-dialog" role="dialog" aria-modal="true" aria-label={`Bande-annonce : ${title}`}>
        <div className="trailer-dialog-header">
          <div>
            <span className="trailer-eyebrow">LA BOBINE • BANDE-ANNONCE</span>
            <h2>{title}</h2>
          </div>
          <button className="trailer-close" type="button" onClick={onClose} aria-label="Fermer le lecteur">×</button>
        </div>
        <div className="trailer-frame">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoKey)}?autoplay=1&rel=0&modestbranding=1`}
            title={`Bande-annonce de ${title}`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
        <p className="trailer-note">Vidéo hébergée par YouTube. La Bobine ne stocke ni ne diffuse directement cette vidéo.</p>
      </section>
    </div>
  );
}
