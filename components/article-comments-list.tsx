'use client';

import { useState } from 'react';

export interface CommentItem {
  id: string;
  content: string;
  authorName: string;
  createdAt: string;
}

interface Props {
  articleSlug: string;
  initialComments: CommentItem[];
  total: number;
  pageSize?: number;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}

export default function ArticleCommentsList({ articleSlug, initialComments, total, pageSize = 3 }: Props) {
  const [comments, setComments] = useState(initialComments);
  const [totalCount, setTotalCount] = useState(total);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const remaining = Math.max(0, totalCount - comments.length);

  const loadMore = async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({
        slug: articleSlug,
        skip: String(comments.length),
        take: String(pageSize),
      });
      const response = await fetch(`/api/article-comments?${params.toString()}`);
      if (!response.ok) throw new Error('Chargement impossible');
      const data: { total: number; comments: CommentItem[] } = await response.json();

      // On évite les doublons si un commentaire a été ajouté entre-temps
      setComments((prev) => {
        const known = new Set(prev.map((c) => c.id));
        return [...prev, ...data.comments.filter((c) => !known.has(c.id))];
      });
      setTotalCount(data.total);
    } catch {
      setError('Impossible de charger les commentaires. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="commentaires" aria-labelledby="commentaires-titre" className="mt-10 scroll-mt-24">
      <h2 id="commentaires-titre" className="text-2xl font-bold tracking-tight">
        Commentaires ({totalCount})
      </h2>

      {comments.length === 0 ? (
        <p className="mt-4 rounded-xl border border-[#071A31]/15 bg-white p-6 text-[#071A31]/75">
          Aucun commentaire pour le moment. Soyez le premier à réagir.
        </p>
      ) : (
        <ul className="mt-6 space-y-4">
          {comments.map((comment) => (
            <li key={comment.id} className="min-w-0 rounded-xl border border-[#071A31]/15 bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <p className="font-semibold">{comment.authorName}</p>
                <time dateTime={comment.createdAt} className="text-sm text-[#071A31]/60">
                  {formatDate(comment.createdAt)}
                </time>
              </div>
              <p className="mt-3 whitespace-pre-line break-words text-[#071A31]/85">{comment.content}</p>
            </li>
          ))}
        </ul>
      )}

      <div aria-live="polite">
        {error && <p className="mt-4 text-sm font-semibold text-red-700">{error}</p>}
      </div>

      {remaining > 0 && (
        <button
          type="button"
          onClick={loadMore}
          disabled={loading}
          className="mt-6 inline-flex items-center justify-center rounded-md border border-[#071A31]/30 px-6 py-3 text-base font-semibold text-[#071A31] transition hover:border-[#071A31] hover:bg-[#071A31]/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#071A31] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading
            ? 'Chargement...'
            : `Voir plus de commentaires (${remaining} restant${remaining > 1 ? 's' : ''})`}
        </button>
      )}
    </section>
  );
}