import type { ReactNode } from 'react';

export const LINKEDIN_URL = 'https://www.linkedin.com/in/micha%C3%ABl-d-avila/';

export function LinkedInLogo({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" className={className}>
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

/** Pastille ronde avec le logo LinkedIn (footer) */
export function LinkedInBadge({ tone = 'onDark' }: { tone?: 'onDark' | 'onLight' }) {
  const colors =
    tone === 'onDark'
      ? 'border-[#FCFBF8]/40 text-[#FCFBF8] hover:bg-[#FCFBF8] hover:text-[#071A31] focus-visible:outline-[#FCFBF8]'
      : 'border-[#071A31]/30 text-[#071A31] hover:bg-[#071A31] hover:text-[#FCFBF8] focus-visible:outline-[#071A31]';
  return (
    <a
      href={LINKEDIN_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="ELVARRA sur LinkedIn (nouvel onglet)"
      className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${colors}`}
    >
      <LinkedInLogo />
    </a>
  );
}

/** Bloc d'invitation à suivre l'entreprise (page article) */
export function LinkedInCallout({ children }: { children?: ReactNode }) {
  return (
    <aside className="flex flex-col gap-4 rounded-xl border border-[#071A31]/15 bg-white p-6">
      <div className="min-w-0">
        <h2 className="text-xl font-bold">Suivez ELVARRA sur LinkedIn</h2>
        <p className="mt-1 text-sm text-[#071A31]/70">
          {children ?? 'Retrouvez nos actualités et nos retours de chantier.'}
        </p>
      </div>
      <a
        href={LINKEDIN_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-2 rounded-md bg-[#071A31] px-5 py-2.5 text-sm font-semibold text-[#FCFBF8] transition hover:bg-[#0d2a4d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#071A31]"
      >
        <LinkedInLogo className="h-4 w-4" />
        Voir la page LinkedIn
        <span className="sr-only"> (nouvel onglet)</span>
      </a>
    </aside>
  );
}