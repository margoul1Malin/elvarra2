interface StarRatingProps {
    /** Note moyenne sur 5 */
    value: number;
    /** Nombre de votes */
    count: number;
    tone?: 'onLight' | 'onDark';
    size?: 'sm' | 'md';
    /** Affiche « 4,5 (12) » à côté des étoiles */
    showLabel?: boolean;
  }
  
  const STAR_POINTS = '12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26';
  
  function Stars({ className }: { className: string }) {
    return (
      <span className="flex whitespace-nowrap" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => (
          <svg key={i} viewBox="0 0 24 24" fill="currentColor" className={`shrink-0 ${className}`}>
            <polygon points={STAR_POINTS} />
          </svg>
        ))}
      </span>
    );
  }
  
  /** Étoiles de la note moyenne (affichage seul, utilisable côté serveur) */
  export function StarRating({
    value,
    count,
    tone = 'onLight',
    size = 'md',
    showLabel = true,
  }: StarRatingProps) {
    const iconSize = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';
    const textColor = tone === 'onDark' ? 'text-[#FCFBF8]/80' : 'text-[#071A31]/70';
  
    if (count === 0) {
      return <p className={`text-sm ${textColor}`}>Pas encore noté</p>;
    }
  
    const clamped = Math.max(0, Math.min(5, value));
    const percent = (clamped / 5) * 100;
    const average = clamped.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    const label = `Note moyenne : ${average} sur 5 (${count} vote${count > 1 ? 's' : ''})`;
  
    const empty = tone === 'onDark' ? 'text-[#FCFBF8]/25' : 'text-[#071A31]/20';
    const filled = tone === 'onDark' ? 'text-[#FCFBF8]' : 'text-[#071A31]';
  
    return (
      <div className="flex items-center gap-2" role="img" aria-label={label}>
        <span className="relative inline-flex">
          <span className={empty}>
            <Stars className={iconSize} />
          </span>
          <span className={`absolute left-0 top-0 overflow-hidden ${filled}`} style={{ width: `${percent}%` }}>
            <Stars className={iconSize} />
          </span>
        </span>
        {showLabel && (
          <span className={`text-sm ${textColor}`} aria-hidden="true">
            {average} ({count})
          </span>
        )}
      </div>
    );
  }
  
  export default StarRating;