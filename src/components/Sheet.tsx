// Fenêtre qui monte du bas de l'écran, avec « Annuler » à gauche et l'action à droite (comme sur iOS).
import { useEffect } from 'react';

interface Props {
  title: string;
  onClose: () => void;
  action?: { label: string; onClick: () => void; disabled?: boolean };
  children: React.ReactNode;
}

export function Sheet({ title, onClose, action, children }: Props) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-grabber" aria-hidden="true" />
        <div className="sheet-bar">
          <button className="btn btn-plain left" onClick={onClose}>
            Annuler
          </button>
          <h2>{title}</h2>
          {action ? (
            <button className="btn btn-plain right" onClick={action.onClick} disabled={action.disabled}>
              {action.label}
            </button>
          ) : (
            <span />
          )}
        </div>
        {children}
      </div>
    </div>
  );
}
