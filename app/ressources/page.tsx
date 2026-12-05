import Link from "next/link";

import { prisma } from "@/lib/prisma";
import ArticlesSearchFilters from "@/components/articles-search-filters";
import ArticlesGrid from "@/components/articles-grid";
import ArticlesPagination from "@/components/articles-pagination";

const container = "mx-auto w-full max-w-6xl px-6";

const btnOnDark =
  "inline-flex items-center justify-center rounded-md bg-[#FCFBF8] px-8 py-4 text-lg font-semibold text-[#071A31] transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCFBF8]";

export default async function RessourcesPage({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    search?: string;
    category?: string;
    sort?: string;
  }>;
}) {
  const ITEMS_PER_PAGE = 12;

  // Récupération des paramètres de recherche
  const resolvedSearchParams = await searchParams;
  const page = Math.max(1, parseInt(resolvedSearchParams.page || "1", 10) || 1);
  const search = resolvedSearchParams.search || "";
  const category = resolvedSearchParams.category || "";
  const sort = resolvedSearchParams.sort || "date";

  // Calcul de l'offset pour la pagination
  const skip = (page - 1) * ITEMS_PER_PAGE;

  // Construction des conditions de recherche
  const where: any = { isPublished: true }; // eslint-disable-line @typescript-eslint/no-explicit-any

  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { excerpt: { contains: search, mode: "insensitive" } },
      { content: { contains: search, mode: "insensitive" } },
    ];
  }

  if (category) {
    where.categoryIds = { has: category };
  }

  const articleInclude = {
    user: { select: { username: true } },
    ratings: { select: { rating: true } },
  };

  // Tri par note : Prisma ne sait pas trier sur une moyenne de relation (MongoDB),
  // on calcule donc l'ordre en mémoire (id + notes uniquement), puis on charge la page demandée.
  let articlesPromise;
  if (sort === "rating") {
    articlesPromise = (async () => {
      const rated = await prisma.article.findMany({
        where,
        select: { id: true, createdAt: true, ratings: { select: { rating: true } } },
      });
      const ranked = rated
        .map((a) => ({
          id: a.id,
          createdAt: a.createdAt,
          count: a.ratings.length,
          average: a.ratings.length
            ? a.ratings.reduce((sum, r) => sum + r.rating, 0) / a.ratings.length
            : 0,
        }))
        // Meilleure moyenne d'abord, puis plus de votes, puis plus récent
        .sort(
          (a, b) =>
            b.average - a.average ||
            b.count - a.count ||
            b.createdAt.getTime() - a.createdAt.getTime()
        );
      const pageIds = ranked.slice(skip, skip + ITEMS_PER_PAGE).map((a) => a.id);
      const pageArticles = await prisma.article.findMany({
        where: { id: { in: pageIds } },
        include: articleInclude,
      });
      return pageIds
        .map((id) => pageArticles.find((a) => a.id === id))
        .filter((a): a is (typeof pageArticles)[number] => Boolean(a));
    })();
  } else {
    articlesPromise = prisma.article.findMany({
      where,
      include: articleInclude,
      orderBy: sort === "title" ? { title: "asc" } : { createdAt: "desc" },
      skip,
      take: ITEMS_PER_PAGE,
    });
  }

  // Récupération des articles et catégories côté serveur
  const [articles, categories, totalCount] = await Promise.all([
    articlesPromise,
    prisma.category.findMany({
      select: { id: true, name: true, slug: true },
    }),
    prisma.article.count({ where }),
  ]);

  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);

  // Conversion des dates en string pour la compatibilité
  const articlesWithStringDates = articles.map(({ ratings, ...article }) => ({
    ...article,
    createdAt: article.createdAt.toISOString(),
    ratingCount: ratings.length,
    averageRating: ratings.length
      ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length
      : 0,
  }));

  return (
    <div className="clearbg text-[#071A31] pt-24">
      {/* ───────── HERO ───────── */}
      <section className="darkbg text-[#FCFBF8] lg:mx-8 lg:rounded-b-2xl">
        <div className={`${container} pb-28 pt-16 sm:pb-32 sm:pt-24`}>
          <h1 className="max-w-4xl text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
            Conseils pour mieux piloter votre entreprise du bâtiment.
          </h1>
        </div>
      </section>

      {/* ───────── RECHERCHE ET FILTRES (chevauche le hero) ───────── */}
      <div className={`${container} relative z-10 -mt-16`}>
        <ArticlesSearchFilters
          categories={categories}
          initialSearch={search}
          initialCategory={category}
          initialSort={sort}
        />
      </div>

      {/* ───────── RÉSULTATS ───────── */}
      <section className="py-14 sm:py-20">
        <div className={container}>
          <p className="mb-8 text-base text-[#071A31]/70" aria-live="polite">
            {totalCount} article{totalCount > 1 ? "s" : ""}
            {search && (
              <>
                {" "}pour «&nbsp;<strong className="text-[#071A31]">{search}</strong>&nbsp;»
              </>
            )}
          </p>

          <ArticlesGrid articles={articlesWithStringDates} categories={categories} />

          <ArticlesPagination
            currentPage={page}
            totalPages={totalPages}
            searchParams={{
              ...(search && { search }),
              ...(category && { category }),
              ...(sort && { sort }),
            }}
          />
        </div>
      </section>

      {/* ───────── APPEL À L'ACTION ───────── */}
      <section className="darkbg px-6 py-20 text-center text-[#FCFBF8] sm:py-24">
        <div className="mx-auto max-w-3xl">
          <p className="text-2xl font-bold leading-snug sm:text-3xl">Parlons de votre besoin.</p>
          <Link href="/contact" className={`${btnOnDark} mt-8`}>
            Planifier un premier échange
          </Link>
        </div>
      </section>
    </div>
  );
}