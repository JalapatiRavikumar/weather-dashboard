function LoadingState({ message = 'Loading data...' }) {
  return (
    <div className="state-card" role="status" aria-live="polite">
      <div className="spinner" />
      <p>{message}</p>
    </div>
  )
}

export default LoadingState
