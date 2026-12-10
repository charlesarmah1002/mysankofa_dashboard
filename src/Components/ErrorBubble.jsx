import { useEffect } from "react";

export const ErrorBubble = ({ message, onClose }) => {
  useEffect(() => {
    if (!message) return;

    const timeoutId = window.setTimeout(onClose, 5000);
    return () => window.clearTimeout(timeoutId);
  }, [message, onClose]);

  if (!message) return null;

  return (
    <div className="error_bubble" role="alert">
      <i className="ri-error-warning-line" aria-hidden="true"></i>
      <p>{message}</p>
      <button type="button" onClick={onClose} aria-label="Dismiss error">
        <i className="ri-close-line" aria-hidden="true"></i>
      </button>
    </div>
  );
};
