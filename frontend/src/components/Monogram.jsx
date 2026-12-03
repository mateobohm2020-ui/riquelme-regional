export const Monogram = ({ size = 44, className = "" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    fill="none"
    className={className}
    data-testid="brand-monogram"
    role="img"
    aria-label="Monograma Don Riquelme"
  >
    <circle cx="50" cy="50" r="47" stroke="#C6A24D" strokeWidth="1.5" />
    <circle cx="50" cy="50" r="40" stroke="#C6A24D" strokeWidth="1" strokeDasharray="3 4" opacity="0.7" />
    <path d="M50 9 L52.4 15.6 L59 18 L52.4 20.4 L50 27 L47.6 20.4 L41 18 L47.6 15.6 Z" fill="#E5CA7E" />
    <text
      x="50"
      y="64"
      textAnchor="middle"
      fontFamily="Cinzel, Georgia, serif"
      fontSize="32"
      fontWeight="700"
      fill="#E5CA7E"
    >
      DR
    </text>
    <text
      x="50"
      y="80"
      textAnchor="middle"
      fontFamily="'Space Mono', monospace"
      fontSize="7"
      letterSpacing="2"
      fill="#C6A24D"
    >
      SAN JUAN
    </text>
  </svg>
);
