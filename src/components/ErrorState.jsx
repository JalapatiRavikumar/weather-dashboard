function ErrorState({ message, onRetry, retryLabel = 'Retry' }) {
  return (
    <div className="state-card error-state" role="alert">
      <p>{message || 'Something went wrong while loading data.'}</p>
      {onRetry && (
        <button type="button" className="btn-primary" onClick={onRetry}>
          {retryLabel}
        </button>
      )}
    </div>
  )
}

export default ErrorState
