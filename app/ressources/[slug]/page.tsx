import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

import { prisma } from "@/lib/prisma";
import { markdownToHtml } from "@/lib/markdown";
import { RatingStars } from "@/components/rating-stars";
import { ArticleComments } from "@/components/article-comments";
import { SocialShare } from "@/components/social-share";
import { LinkedInCallout } from "@/components/linkedin-link";
import ArticleCommentsList from "@/components/article-comments-list";
import StarRating from "@/components/star-rating-display";

const container = "mx-auto w-full max-w-6xl px-6";

const btnOnDark =
  "inline-flex items-center justify-center rounded-md bg-[#FCFBF8] px-8 py-4 text-lg font-semibold text-[#071A31] transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCFBF8]";

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  
  // Récupérer l'article actuel
  const article = await prisma.article.findUnique({
    where: { slug },
    include: {
      user: {
        select: {
          username: true,
        },
      },
      // Seul le nombre de commentaires est chargé ici : les premiers sont récupérés
      // juste après (3 maximum), les suivants à la demande.
      _count: { select: { comments: true } },
      ratings: {
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });

  // Récupérer les catégories pour afficher leurs noms
  const categories = await prisma.category.findMany({
    where: {
      id: {
        in: article?.categoryIds || []
      }
    },
    select: {
      id: true,
      name: true,
      slug: true
    }
  });

  // Récupérer tous les articles publiés pour la navigation
  const allArticles = await prisma.article.findMany({
    where: { isPublished: true },
    select: {
      id: true,
      title: true,
      excerpt: true,
      slug: true,
      imageUrl: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });

  // Trouver l'index de l'article actuel
  const currentIndex = allArticles.findIndex(a => a.slug === slug);
  
  // Récupérer 3 articles précédents et 3 suivants
  const previousArticles = allArticles
    .slice(Math.max(0, currentIndex - 3), currentIndex)
    .reverse();
  
  const nextArticles = allArticles
    .slice(currentIndex + 1, Math.min(allArticles.length, currentIndex + 4));

  if (!article || !article.isPublished) {
    notFound();
  }

  // Premiers commentaires seulement (3 par page, « Voir plus » charge la suite)
  const COMMENTS_PAGE_SIZE = 3;
  const firstComments = await prisma.comment.findMany({
    where: { articleId: article.id },
    orderBy: { createdAt: "desc" },
    take: COMMENTS_PAGE_SIZE,
    select: {
      id: true,
      content: true,
      authorName: true,
      createdAt: true,
      user: { select: { username: true } },
    },
  });
  const commentsTotal = article._count.comments;

  // Calculer la note moyenne
  const averageRating = article.ratings.length > 0
    ? article.ratings.reduce((sum, rating) => sum + rating.rating, 0) / article.ratings.length
    : 0;

  // Convertir le contenu Markdown en HTML pour les articles gratuits
  const htmlContent = await markdownToHtml(article.content);


  // Articles voisins affichés en fin de page (remplace la barre fixe du bas)
  const neighbours = [
    ...previousArticles.map((a) => ({ ...a, direction: "Précédent" })),
    ...nextArticles.map((a) => ({ ...a, direction: "Suivant" })),
  ];

  return (
    <div className="clearbg text-[#071A31] pt-24">
      {/* ───────── EN-TÊTE ───────── */}
      <section className="darkbg text-[#FCFBF8] lg:mx-8 lg:rounded-b-2xl">
        <div className={`${container} py-16 sm:py-20`}>
          <nav aria-label="Fil d'Ariane" className="text-sm text-[#FCFBF8]/75">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/ressources" className="underline underline-offset-4 hover:no-underline">
                  Ressources
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="min-w-0 max-w-full truncate font-semibold text-[#FCFBF8]">
                {article.title}
              </li>
            </ol>
          </nav>

          {categories.length > 0 && (
            <ul className="mt-8 flex flex-wrap gap-2">
              {categories.map((category) => (
                <li key={category.id}>
                  <Link
                    href={`/categories/${category.slug}`}
                    className="inline-block rounded-full border border-[#FCFBF8]/40 px-4 py-1 text-sm font-semibold transition hover:bg-[#FCFBF8]/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCFBF8]"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <h1 className="mt-6 max-w-4xl break-words text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl">
            {article.title}
          </h1>

          {article.excerpt && (
            <p className="mt-6 max-w-3xl text-lg text-[#FCFBF8]/85 sm:text-xl">{article.excerpt}</p>
          )}

          <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#FCFBF8]/80">
            <span>Par {article.user.username}</span>
            <span>{format(article.createdAt, "dd MMMM yyyy", { locale: fr })}</span>
            <span>
              {commentsTotal} commentaire{commentsTotal > 1 ? "s" : ""}
            </span>
          </p>
          <div className="mt-4">
            <StarRating value={averageRating} count={article.ratings.length} tone="onDark" />
          </div>
        </div>
      </section>

      {/* ───────── CONTENU ───────── */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-10 px-6 lg:grid-cols-[22rem_minmax(0,1fr)] lg:items-start lg:gap-12">
          {/* Article (affiché en premier sur mobile, à droite sur grand écran) */}
          <div className="min-w-0 lg:col-start-2 lg:row-start-1">
            {article.imageUrl && (
              <Image
                src={article.imageUrl}
                alt={article.title}
                className="mb-10 aspect-[16/9] w-full rounded-xl border border-[#071A31]/10 object-cover"
                width={1200}
                height={675}
                priority
              />
            )}

            <div className="mb-8">
              <SocialShare
                title={article.title}
                url={`${process.env.NEXT_PUBLIC_SITE_URL || "https://www.elvarra.fr"}/ressources/${article.slug}`}
                description={article.excerpt || undefined}
              />
            </div>

            <article className="min-w-0 rounded-xl border border-[#071A31]/15 bg-white p-6 sm:p-10">
              <div
                className="markdown-preview break-words text-left"
                dangerouslySetInnerHTML={{ __html: htmlContent }}
              />
            </article>

            {/* Commentaires : toujours sous l'article, 3 à la fois */}
            <ArticleCommentsList
              key={commentsTotal}
              articleSlug={slug}
              total={commentsTotal}
              initialComments={firstComments.map((comment) => ({
                id: comment.id,
                content: comment.content,
                authorName: comment.user?.username || comment.authorName,
                createdAt: comment.createdAt.toISOString(),
              }))}
            />
          </div>

          {/* Colonne latérale : à gauche et fixe pendant le défilement sur grand écran */}
          <aside
            aria-label="Interagir avec l'article"
            className="min-w-0 space-y-6 lg:sticky lg:top-24 lg:col-start-1 lg:row-start-1 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:pr-1"
          >
            <section className="rounded-xl border border-[#071A31]/15 bg-white p-6">
              <h2 className="text-xl font-bold">Noter cet article</h2>
              <p className="mt-1 text-sm text-[#071A31]/70">Donnez votre avis sur cet article</p>
              <div className="mt-4">
                <RatingStars articleSlug={slug} currentRating={0} />
              </div>
            </section>

            <LinkedInCallout />

            <div className="min-w-0">
              <ArticleComments articleSlug={slug} />
            </div>
          </aside>
        </div>
      </section>

      {/* ───────── CONTINUER LA LECTURE ───────── */}
      {neighbours.length > 0 && (
        <section className="border-y border-[#071A31]/10 bg-white py-16 sm:py-20">
          <div className={container}>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Continuer la lecture</h2>
            <p className="mt-3 text-[#071A31]/70">
              Article {currentIndex + 1} sur {allArticles.length}
            </p>

            <ul className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {neighbours.map((item) => (
                <li key={item.id} className="min-w-0">
                  <Link
                    href={`/ressources/${item.slug}`}
                    className="group clearbg flex h-full flex-col overflow-hidden rounded-xl border border-[#071A31]/15 transition hover:border-[#071A31]/50 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#071A31]"
                  >
                    {item.imageUrl && (
                      <span className="relative block aspect-[16/9] w-full bg-[#071A31]/5">
                        <Image
                          src={item.imageUrl}
                          alt=""
                          fill
                          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                          className="object-cover"
                        />
                      </span>
                    )}
                    <span className="flex flex-1 flex-col p-5">
                      <span className="text-xs font-semibold uppercase tracking-wide text-[#071A31]/60">
                        {item.direction}
                      </span>
                      <span className="mt-2 text-lg font-bold leading-snug group-hover:underline group-hover:underline-offset-4">
                        {item.title}
                      </span>
                      {item.excerpt && (
                        <span className="mt-2 line-clamp-2 text-sm text-[#071A31]/75">{item.excerpt}</span>
                      )}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-10">
              <Link
                href="/ressources"
                className="inline-flex items-center justify-center rounded-md border border-[#071A31]/30 px-6 py-3 text-base font-semibold text-[#071A31] transition hover:border-[#071A31] hover:bg-[#071A31]/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#071A31]"
              >
                Voir toutes les ressources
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