"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/hooks/useAuth";

interface Comment {
  id: string;
  content: string;
  createdAt: string;
  user?: {
    username: string;
  };
  authorName?: string;
}

interface ArticleCommentsProps {
  articleSlug: string;
  onCommentAdded?: (comment: Comment) => void;
}

const btnPrimary =
  "inline-flex w-full items-center justify-center rounded-md bg-[#071A31] px-5 py-2.5 text-sm font-semibold text-[#FCFBF8] transition hover:bg-[#0d2a4d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#071A31] disabled:cursor-not-allowed disabled:opacity-50";

/**
 * Formulaire pour laisser un commentaire.
 * La liste des commentaires est affichée sous l'article par <ArticleCommentsList />.
 */
export function ArticleComments({ articleSlug, onCommentAdded }: ArticleCommentsProps) {
  const [newComment, setNewComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const { user } = useAuth();
  const router = useRouter();

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!user) {
      setFeedback({ type: "error", text: "Vous devez être connecté pour commenter." });
      return;
    }

    if (!newComment.trim()) {
      setFeedback({ type: "error", text: "Le commentaire ne peut pas être vide." });
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/articles/${articleSlug}/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content: newComment }),
      });

      if (response.ok) {
        const comment = await response.json();
        setNewComment("");
        setFeedback({ type: "success", text: "Votre commentaire a été publié." });
        onCommentAdded?.(comment);
        // Recharge les données de la page : la liste sous l'article se met à jour
        router.refresh();
      } else {
        const error = await response.json();
        setFeedback({ type: "error", text: error.error || "Erreur lors de l'ajout du commentaire." });
      }
    } catch (error) {
      console.error("Erreur lors de l'ajout du commentaire:", error);
      setFeedback({ type: "error", text: "Erreur lors de l'ajout du commentaire." });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="rounded-xl border border-[#071A31]/15 bg-white p-6">
      {user ? (
        <>
          <h2 className="text-xl font-bold">Laisser un commentaire</h2>
          <p className="mt-1 text-sm text-[#071A31]/70">Partagez votre avis sur cet article</p>

          <form onSubmit={handleSubmitComment} className="mt-4 space-y-4">
            <label htmlFor="new-comment" className="sr-only">
              Votre commentaire
            </label>
            <textarea
              id="new-comment"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Écrivez votre commentaire ici..."
              rows={4}
              disabled={isSubmitting}
              className="w-full resize-none rounded-md border border-[#071A31]/25 bg-white px-4 py-3 text-base text-[#071A31] placeholder:text-[#071A31]/40 focus:border-[#071A31] focus:outline-none focus:ring-2 focus:ring-[#071A31]/25 disabled:opacity-60"
            />
            <button type="submit" disabled={isSubmitting || !newComment.trim()} className={btnPrimary}>
              {isSubmitting ? "Envoi..." : "Publier le commentaire"}
            </button>
          </form>

          <div aria-live="polite">
            {feedback && (
              <p
                className={`mt-3 text-sm font-semibold ${
                  feedback.type === "success" ? "text-green-800" : "text-red-700"
                }`}
              >
                {feedback.text}
              </p>
            )}
          </div>
        </>
      ) : (
        <>
          <h2 className="text-xl font-bold">Laisser un commentaire</h2>
          <p className="mt-1 text-sm text-[#071A31]/70">Connectez-vous pour ajouter un commentaire</p>
          <Link href="/login" className={`${btnPrimary} mt-4`}>
            Se connecter
          </Link>
        </>
      )}
    </section>
  );
}