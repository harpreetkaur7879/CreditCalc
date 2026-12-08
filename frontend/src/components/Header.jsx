export default function Header() {
  return (
    <header className="header">
      <div className="container header__inner">
        <a className="brand" href="/" aria-label="CreditCalc home">
          <span className="brand__mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" width="32" height="32">
              <rect width="32" height="32" rx="7" fill="currentColor" />
              <path
                d="M20.5 11.2a6 6 0 1 0 0 9.6"
                fill="none"
                stroke="#fff"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
              <circle cx="23" cy="16" r="1.6" fill="#7fb0ff" />
            </svg>
          </span>
          <span className="brand__name">
            Credit<strong>Calc</strong>
          </span>
        </a>
        <span className="header__tag">Loan EMI Calculator</span>
      </div>
    </header>
  );
}
