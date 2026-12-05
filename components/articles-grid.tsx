import Link from 'next/link';
import StarRating from '@/components/star-rating-display';

interface Article {
  id: string;
  title: string;
  excerpt: string | null;
  slug: string;
  imageUrl: string | null;
  categoryIds: string[];
  createdAt: string;
  user: {
    username: string;
  };
  /** Note moyenne sur 5 et nombre de votes (affichés si renseignés) */
  averageRating?: number;
  ratingCount?: number;
}

interface Category {
  id: string;
  name: string;
}

interface ArticlesGridProps {
  articles: Article[];
  categories?: Category[];
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default function ArticlesGrid({ articles, categories = [] }: ArticlesGridProps) {
  if (articles.length === 0) {
    return (
      <div className="rounded-xl border border-[#071A31]/20 bg-white p-10 text-center">
        <p className="text-lg text-[#071A31]/80">Aucun article trouvé.</p>
        <Link
          href="/ressources"
          className="mt-4 inline-block font-semibold underline underline-offset-4 hover:no-underline"
        >
          Réinitialiser la recherche
        </Link>
      </div>
    );
  }

  const categoryNames = new Map(categories.map((c) => [c.id, c.name]));

  return (
    <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
      {articles.map((article) => {
        const categoryName = article.categoryIds.map((id) => categoryNames.get(id)).find(Boolean);

        return (
          <li key={article.id}>
            <article className="group h-full overflow-hidden rounded-xl border border-[#071A31]/15 bg-white transition hover:border-[#071A31]/40 hover:shadow-lg">
              <Link
                href={`/ressources/${article.slug}`}
                className="flex h-full flex-col focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#071A31]"
              >
                <div className="aspect-[16/9] w-full overflow-hidden">
                  {article.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={article.imageUrl}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div aria-hidden="true" className="darkbg h-full w-full" />
                  )}
                </div>

                <div className="flex flex-1 flex-col p-6">
                  {categoryName && (
                    <p className="mb-3 self-start rounded-full border border-[#071A31]/30 px-3 py-1 text-xs font-semibold">
                      {categoryName}
                    </p>
                  )}

                  <h2 className="text-xl font-bold leading-snug">{article.title}</h2>

                  {article.excerpt && (
                    <p className="mt-3 line-clamp-3 flex-1 text-[#071A31]/80">{article.excerpt}</p>
                  )}

                  {article.ratingCount !== undefined && (
                    <div className="mt-4">
                      <StarRating value={article.averageRating ?? 0} count={article.ratingCount} size="sm" />
                    </div>
                  )}

                  <div className="mt-5 flex items-center justify-between gap-4 border-t border-[#071A31]/10 pt-4 text-sm">
                    <p className="text-[#071A31]/65">
                      {article.user?.username ? `${article.user.username} · ` : ''}
                      <time dateTime={article.createdAt}>{formatDate(article.createdAt)}</time>
                    </p>
                    <span aria-hidden="true" className="font-semibold">
                      Lire →
                    </span>
                  </div>
                </div>
              </Link>
            </article>
          </li>
        );
      })}
    </ul>
  );
}