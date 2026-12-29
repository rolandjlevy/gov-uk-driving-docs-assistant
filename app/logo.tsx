export function VehicleCardLogo({ className = 'logo' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      {/* Rounded teal badge */}
      <rect width="64" height="64" rx="14" fill="#173D36" />

      {/* Document frame */}
      <rect x="15" y="11" width="34" height="42" rx="5" stroke="#FFFFFF" strokeWidth="3.2" />

      {/* Minimal front-view car silhouette */}
      <path
        d="M24.5 22.5C25.2 20.6 26.8 19.5 28.9 19.5H35.1C37.2 19.5 38.8 20.6 39.5 22.5L41.8 28.5C42.9 29.3 43.5 30.5 43.5 32V36.5C43.5 37.6 42.6 38.5 41.5 38.5H40.5V40C40.5 41.1 39.6 42 38.5 42H37.5C36.4 42 35.5 41.1 35.5 40V38.5H28.5V40C28.5 41.1 27.6 42 26.5 42H25.5C24.4 42 23.5 41.1 23.5 40V38.5H22.5C21.4 38.5 20.5 37.6 20.5 36.5V32C20.5 30.5 21.1 29.3 22.2 28.5L24.5 22.5Z"
        fill="#FFFFFF"
      />
      {/* Windscreen cutout */}
      <path
        d="M26.4 23.5L24.9 27.5H39.1L37.6 23.5C37.3 22.7 36.6 22.2 35.8 22.2H28.2C27.4 22.2 26.7 22.7 26.4 23.5Z"
        fill="#173D36"
      />
      {/* Headlights & grille */}
      <rect x="23.5" y="31.5" width="5.2" height="2.6" rx="1.3" fill="#173D36" />
      <rect x="35.3" y="31.5" width="5.2" height="2.6" rx="1.3" fill="#173D36" />
      <rect x="30.2" y="32" width="3.6" height="2" rx="1" fill="#173D36" />

      {/* Document lines */}
      <line x1="22" y1="46.5" x2="42" y2="46.5" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
      <line x1="22" y1="50.5" x2="35" y2="50.5" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}
