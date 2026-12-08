export default function ResultCard({ label, value, tone = 'default', note }) {
  return (
    <div className={`result-card result-card--${tone}`}>
      <p className="result-card__label">{label}</p>
      <p className="result-card__value">{value}</p>
      {note && <p className="result-card__note">{note}</p>}
    </div>
  );
}
