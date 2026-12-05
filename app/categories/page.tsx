import Link from "next/link";

import { prisma } from "@/lib/prisma";
import ArticlesGrid from "@/components/articles-grid";

const container = "mx-auto w-full max-w-7xl px-6";

const btnOnDark =
  "inline-flex items-center justify-center rounded-md bg-[#FCFBF8] px-8 py-4 text-lg font-semibold text-[#071A31] transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCFBF8]";
const btnOutlineOnLight =
  "inline-flex items-center justify-center rounded-md border border-[#071A31]/30 px-6 py-3 text-base font-semibold text-[#071A31] transition hover:border-[#071A31] hover:bg-[#071A31]/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#071A31]";

// Initiales affichées dans la pastille de chaque catégorie
function initials(name: string) {
  const words = name.split(" ").filter(Boolean);
  const letters = words.length >= 2 ? words.slice(0, 2).map((w) => w.charAt(0)) : [name.slice(0, 2)];
  return letters.join("").toUpperCase();
}

export default async function CategoriesPage() {
  // Récupération des catégories et des articles mis en avant côté serveur
  const [categories, featuredArticles] = await Promise.all([
    prisma.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, slug: true, description: true },
    }),
    prisma.article.findMany({
      where: { isPublished: true, isMarketing: true },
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
      take: 3,
    }),
  ]);

  // Nombre d'articles publiés par catégorie
  const categoriesWithCount = await Promise.all(
    categories.map(async (category) => ({
      ...category,
      articleCount: await prisma.article.count({
        where: { isPublished: true, categoryIds: { has: category.id } },
      }),
    }))
  );

  return (
    <div className="clearbg text-[#071A31] pt-24">
      {/* ───────── HERO ───────── */}
      <section className="darkbg text-[#FCFBF8] lg:mx-8 lg:rounded-b-2xl">
        <div className={`${container} py-16 sm:py-24`}>
          <h1 className="max-w-4xl break-words text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
            Nos conseils par thématique.
          </h1>
          <p className="mt-6 max-w-3xl text-lg text-[#FCFBF8]/85 sm:text-xl">
            Articles, analyses et guides pratiques classés par domaine : conduite de travaux, gestion
            d&apos;affaires, organisation de chantier, recrutement et externalisation, rentabilité et
            pilotage d&apos;entreprise, études et assistance à maîtrise d&apos;ouvrage.
          </p>
          <Link
            href="/ressources"
            className="mt-8 inline-block text-lg font-semibold underline underline-offset-4 hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCFBF8]"
          >
            Rechercher dans toutes les ressources
          </Link>
        </div>
      </section>

      {/* ───────── CATÉGORIES ───────── */}
      <section className="py-20 sm:py-28">
        <div className={container}>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Toutes les catégories</h2>

          {categoriesWithCount.length > 0 ? (
            <ul className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {categoriesWithCount.map((category) => (
                <li key={category.id} className="min-w-0">
                  <Link
                    href={`/categories/${category.slug}`}
                    className="group flex h-full w-full min-w-0 flex-col rounded-xl border border-[#071A31]/15 bg-white p-6 transition hover:border-[#071A31]/50 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#071A31] sm:p-8"
                  >
                    <span
                      aria-hidden="true"
                      className="darkbg flex h-12 w-12 items-center justify-center rounded-lg text-base font-bold text-[#FCFBF8]"
                    >
                      {initials(category.name)}
                    </span>

                    <h3 className="mt-5 text-xl font-bold leading-snug group-hover:underline group-hover:underline-offset-4">
                      {category.name}
                    </h3>

                    <p className="mt-3 line-clamp-3 flex-1 text-[#071A31]/80">
                      {category.description || "Articles et conseils sur cette thématique."}
                    </p>

                    <div className="mt-6 flex items-center justify-between border-t border-[#071A31]/10 pt-4 text-sm">
                      <span className="text-[#071A31]/65">
                        {category.articleCount} article{category.articleCount > 1 ? "s" : ""}
                      </span>
                      <span aria-hidden="true" className="font-semibold">
                        Voir →
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-12 rounded-xl border border-[#071A31]/20 bg-white p-10 text-center">
              <p className="text-lg text-[#071A31]/80">Les catégories seront bientôt disponibles.</p>
            </div>
          )}
        </div>
      </section>

      {/* ───────── ARTICLES À LA UNE ───────── */}
      {featuredArticles.length > 0 && (
        <section className="border-y border-[#071A31]/10 bg-white py-20 sm:py-28">
          <div className={container}>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">À la une</h2>

            <div className="mt-12">
              <ArticlesGrid
                articles={featuredArticles.map(({ ratings, ...article }) => ({
                  ...article,
                  createdAt: article.createdAt.toISOString(),
                  ratingCount: ratings.length,
                  averageRating: ratings.length
                    ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length
                    : 0,
                }))}
                categories={categories}
              />
            </div>

            <div className="mt-10">
              <Link href="/ressources" className={btnOutlineOnLight}>
                Voir tous les articles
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