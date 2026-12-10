export const LoadingScreen = ({ message = "Loading..." }) => (
  <div className="loading_screen" role="status" aria-live="polite">
    <span className="loading_spinner" aria-hidden="true" />
    <span>{message}</span>
  </div>
);
