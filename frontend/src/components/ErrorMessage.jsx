export default function ErrorMessage({ title = 'Something went wrong', message, onRetry }) {
  if (!message) return null;
  return (
    <div className="alert" role="alert">
      <svg className="alert__icon" viewBox="0 0 20 20" aria-hidden="true">
        <path
          fill="currentColor"
          d="M10 1.7a8.3 8.3 0 1 0 0 16.6 8.3 8.3 0 0 0 0-16.6Zm.9 12.4H9.1v-1.8h1.8v1.8Zm0-3.4H9.1V5.9h1.8v4.8Z"
        />
      </svg>
      <div>
        <p className="alert__title">{title}</p>
        <p className="alert__body">{message}</p>
        {onRetry && (
          <button type="button" className="link-button" onClick={onRetry}>
            Try again
          </button>
        )}
      </div>
    </div>
  );
}
