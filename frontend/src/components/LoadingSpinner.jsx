export default function LoadingSpinner({ label = 'Loading', size = 'md' }) {
  return (
    <span className={`spinner spinner--${size}`} role="status">
      <span className="visually-hidden">{label}</span>
    </span>
  );
}
