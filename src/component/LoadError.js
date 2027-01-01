function LoadError({ onRetry }) {
  return (
    <div className="message" role="alert">
      <p>Le chargement a échoué. Vérifiez votre connexion, puis réessayez.</p>
      <button type="button" className="button" onClick={onRetry}>
        Réessayer
      </button>
    </div>
  );
}

export default LoadError;
