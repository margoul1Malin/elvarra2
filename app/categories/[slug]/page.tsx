import { notFound } from "next/navigation";
import Link from "next/link";

import { prisma } from "@/lib/prisma";
import ArticlesGrid from "@/components/articles-grid";
import ArticlesPagination from "@/components/articles-pagination";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

const container = "mx-auto w-full max-w-6xl px-6";

const btnOnDark =
  "inline-flex items-center justify-center rounded-md bg-[#FCFBF8] px-8 py-4 text-lg font-semibold text-[#071A31] transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCFBF8]";
const btnOutlineOnLight =
  "inline-flex items-center justify-center rounded-md border border-[#071A31]/30 px-6 py-3 text-base font-semibold text-[#071A31] transition hover:border-[#071A31] hover:bg-[#071A31]/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#071A31]";

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const { slug } = await params;
  const { page } = await searchParams;
  const pageNumber = Math.max(1, parseInt(page || "1", 10) || 1);
  const limit = 9;
  const skip = (pageNumber - 1) * limit;

  // Récupérer la catégorie (notFound() hors try/catch : une erreur base de données
  // ne doit pas se transformer en 404 aux yeux des moteurs de recherche)
  const category = await prisma.category.findUnique({
    where: { slug },
  });

  if (!category) {
    notFound();
  }

  const where = { isPublished: true, categoryIds: { has: category.id } };

  const [articles, total, otherCategories] = await Promise.all([
    // Articles de cette catégorie (uniquement les champs affichés)
    prisma.article.findMany({
      where,
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        imageUrl: true,
        categoryIds: true,
        createdAt: true,
        user: { select: { username: true } },
        ratings: { select: { rating: true } },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.article.count({ where }),
    // Autres catégories pour le maillage interne
    prisma.category.findMany({
      where: { id: { not: category.id } },
      orderBy: { createdAt: "asc" },
      select: { id: true, name: true, slug: true, description: true },
      take: 4,
    }),
  ]);

  const relatedCategories = await Promise.all(
    otherCategories.map(async (cat) => ({
      ...cat,
      articleCount: await prisma.article.count({
        where: { isPublished: true, categoryIds: { has: cat.id } },
      }),
    }))
  );

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="clearbg text-[#071A31] pt-24">
      {/* ───────── HERO ───────── */}
      <section className="darkbg text-[#FCFBF8] lg:mx-8 lg:rounded-b-2xl">
        <div className={`${container} py-16 sm:py-24`}>
          <nav aria-label="Fil d'Ariane" className="text-sm text-[#FCFBF8]/75">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" className="underline underline-offset-4 hover:no-underline">
                  Accueil
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href="/categories" className="underline underline-offset-4 hover:no-underline">
                  Catégories
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="font-semibold text-[#FCFBF8]">
                {category.name}
              </li>
            </ol>
          </nav>

          <h1 className="mt-8 max-w-4xl break-words text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
            {category.name}
          </h1>

          {category.description && (
            <p className="mt-6 max-w-3xl text-lg text-[#FCFBF8]/85 sm:text-xl">{category.description}</p>
          )}

          <p className="mt-8 inline-block rounded-full border border-[#FCFBF8]/40 px-5 py-2 text-base font-semibold">
            {total} article{total > 1 ? "s" : ""}
          </p>
        </div>
      </section>

      {/* ───────── ARTICLES ───────── */}
      <section className="py-16 sm:py-24">
        <div className={container}>
          {articles.length > 0 ? (
            <>
              <ArticlesGrid
                articles={articles.map(({ ratings, ...article }) => ({
                  ...article,
                  createdAt: article.createdAt.toISOString(),
                  ratingCount: ratings.length,
                  averageRating: ratings.length
                    ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length
                    : 0,
                }))}
                categories={[category]}
              />

              <ArticlesPagination
                currentPage={pageNumber}
                totalPages={totalPages}
                basePath={`/categories/${slug}`}
              />
            </>
          ) : (
            <div className="rounded-xl border border-[#071A31]/20 bg-white p-10 text-center sm:p-14">
              <h2 className="text-2xl font-bold">Aucun article dans cette catégorie</h2>
              <p className="mx-auto mt-3 max-w-xl text-lg text-[#071A31]/80">
                Aucun article n&apos;est disponible dans la catégorie « {category.name} » pour le moment.
              </p>
              <Link href="/ressources" className={`${btnOutlineOnLight} mt-8`}>
                Voir tous les articles
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* ───────── AUTRES CATÉGORIES (maillage interne) ───────── */}
      {relatedCategories.length > 0 && (
        <section className="border-y border-[#071A31]/10 bg-white py-16 sm:py-24">
          <div className={container}>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Nos autres thématiques</h2>
            <p className="mt-4 max-w-3xl text-lg text-[#071A31]/80">
              Explorez les autres domaines couverts par nos articles et guides pratiques.
            </p>

            <ul className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {relatedCategories.map((cat) => (
                <li key={cat.id} className="min-w-0">
                  <Link
                    href={`/categories/${cat.slug}`}
                    className="group clearbg flex h-full flex-col rounded-xl border border-[#071A31]/15 p-6 transition hover:border-[#071A31]/50 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#071A31]"
                  >
                    <h3 className="text-lg font-bold leading-snug group-hover:underline group-hover:underline-offset-4">
                      {cat.name}
                    </h3>
                    <p className="mt-3 line-clamp-2 flex-1 text-[#071A31]/80">
                      {cat.description || "Articles et conseils sur cette thématique."}
                    </p>
                    <p className="mt-5 text-sm text-[#071A31]/65">
                      {cat.articleCount} article{cat.articleCount > 1 ? "s" : ""}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-10">
              <Link href="/categories" className={btnOutlineOnLight}>
                Voir toutes les catégories
              </Link>
            </div>
          </div>
        </section>
      )}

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