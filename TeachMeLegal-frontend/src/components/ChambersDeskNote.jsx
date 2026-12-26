export default function ChambersDeskNote({
  quote = '“Every study guide here is drafted with courtroom precision so you spend less time sorting statutes and more time mastering law.”',
  author = 'Adv. Prashant Jha',
  credentials = 'Supreme Court of India & High Court of Delhi',
}) {
  return (
    <div className="chambers-desk-note">
      <p>{quote}</p>
      <div className="chambers-desk-sign">
        <div>
          <strong>{author}</strong>
          <span>{credentials}</span>
        </div>
        <svg
          width="88"
          height="28"
          viewBox="0 0 120 38"
          fill="none"
          aria-hidden="true"
          style={{ color: 'var(--accent-gold)', opacity: 0.85, flexShrink: 0 }}
        >
          <path
            d="M6 27C14 10 21 6 19 25C18 30 27 12 35 16C39 18 34 26 42 23C49 20 55 12 58 22C60 28 69 17 75 21C82 25 90 11 94 23C97 30 106 19 114 21"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}
