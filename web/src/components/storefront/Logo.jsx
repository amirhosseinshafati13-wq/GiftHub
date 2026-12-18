export default function Logo({ compact = false }) {
  return (
    <span className="logo">
      <svg className="logo-mark" viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="amiranGold" x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
            <stop stopColor="#E5CC8B" />
            <stop offset="1" stopColor="#C9A44C" />
          </linearGradient>
        </defs>
        <path
          d="M24 4.5 44 43.5h-9.6L24 21.4 13.6 43.5H4L24 4.5Z"
          fill="url(#amiranGold)"
        />
        <path d="M24 27.5 30.6 43.5h-13.2L24 27.5Z" fill="#080808" opacity="0.55" />
        <path d="M24 4.5 44 43.5" stroke="#F8F6F0" strokeOpacity="0.16" strokeWidth="0.8" />
      </svg>
      {!compact && (
        <span className="logo-text">
          <span className="logo-name">امیران استون</span>
          <span className="logo-en">Amiran Stone Industries</span>
        </span>
      )}
    </span>
  )
}
