import { useEffect } from "react";

export const Popup = ({ isOpen, onClose, title, children }) => {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      id="pop_up_container"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section role="dialog" aria-modal="true" aria-label={title || "Popup"} id="main_pop_up">
        <header>
          {title && <h2>{title}</h2>}
          <button type="button" onClick={onClose} aria-label="Close popup">
            <i className="ri-close-line"></i>
          </button>
        </header>
        {children}
      </section>
    </div>
  );
};
