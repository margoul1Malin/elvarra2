import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';

interface ArticlesPaginationProps {
  currentPage: number;
  totalPages: number;
  searchParams?: Record<string, string>;
  /** Chemin de base des liens de pagination (défaut : /ressources) */
  basePath?: string;
}

const control =
  'inline-flex h-11 items-center justify-center gap-1 rounded-md border px-4 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#071A31]';
const enabled = 'border-[#071A31]/30 bg-white text-[#071A31] hover:border-[#071A31] hover:bg-[#071A31]/5';
const disabled = 'cursor-not-allowed border-[#071A31]/10 bg-[#071A31]/5 text-[#071A31]/35';

export default function ArticlesPagination({
  currentPage,
  totalPages,
  searchParams = {},
  basePath = '/ressources',
}: ArticlesPaginationProps) {
  if (totalPages <= 1) return null;

  // Fonction pour construire l'URL avec tous les paramètres
  const buildPageUrl = (page: number) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', page.toString());
    return `${basePath}?${params.toString()}`;
  };

  return (
    <nav aria-label="Pagination" className="mt-12 flex flex-wrap items-center justify-center gap-2">
      {/* Bouton Précédent */}
      {currentPage > 1 ? (
        <Link href={buildPageUrl(currentPage - 1)} className={`${control} ${enabled}`}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Précédent</span>
          <span className="sr-only sm:hidden">Page précédente</span>
        </Link>
      ) : (
        <span aria-disabled="true" className={`${control} ${disabled}`}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Précédent</span>
        </span>
      )}

      {/* Numéros de page */}
      <div className="flex gap-1">
        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
          let pageNum;
          if (totalPages <= 5) {
            pageNum = i + 1;
          } else if (currentPage <= 3) {
            pageNum = i + 1;
          } else if (currentPage >= totalPages - 2) {
            pageNum = totalPages - 4 + i;
          } else {
            pageNum = currentPage - 2 + i;
          }

          const isActive = currentPage === pageNum;

          return (
            <Link
              key={pageNum}
              href={buildPageUrl(pageNum)}
              className={`${control} w-11 px-0 ${
                isActive
                  ? 'border-[#071A31] bg-[#071A31] text-[#FCFBF8]'
                  : enabled
              }`}
              aria-current={isActive ? 'page' : undefined}
              aria-label={`Page ${pageNum}`}
            >
              {pageNum}
            </Link>
          );
        })}
      </div>

      {/* Bouton Suivant */}
      {currentPage < totalPages ? (
        <Link href={buildPageUrl(currentPage + 1)} className={`${control} ${enabled}`}>
          <span className="hidden sm:inline">Suivant</span>
          <span className="sr-only sm:hidden">Page suivante</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      ) : (
        <span aria-disabled="true" className={`${control} ${disabled}`}>
          <span className="hidden sm:inline">Suivant</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </span>
      )}
    </nav>
  );
}