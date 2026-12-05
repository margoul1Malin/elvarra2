'use client';

import { Facebook, Twitter, MessageCircle, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

interface SocialShareProps {
  title: string;
  url: string;
  description?: string;
}

export function SocialShare({ title, url }: SocialShareProps) {
  const [copied, setCopied] = useState(false);

  // Texte par défaut pour le partage
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  // URLs de partage pour chaque réseau social
  const shareLinks = {
    twitter: `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    reddit: `https://reddit.com/submit?url=${encodedUrl}&title=${encodedTitle}`,
    sms: `sms:?&body=${encodedTitle}%20${encodedUrl}`,
  };

  const handleCopyLink = async () => {
    try {
      // Vérifier si l'API Clipboard est disponible
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } else {
        // Fallback pour les navigateurs plus anciens ou contexte non-HTTPS
        const textArea = document.createElement('textarea');
        textArea.value = url;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        
        try {
          document.execCommand('copy');
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch (err) {
          console.error('Fallback: Erreur lors de la copie:', err);
        }
        
        document.body.removeChild(textArea);
      }
    } catch (err) {
      console.error('Erreur lors de la copie du lien:', err);
    }
  };

  return (
    <div className="bg-gradient-to-r from-blue-50 via-purple-50 to-pink-50 dark:from-blue-950/30 dark:via-purple-950/30 dark:to-pink-950/30 rounded-xl p-6 border-2 border-blue-200 dark:border-blue-800 shadow-lg">
      <div className="flex items-center gap-3 mb-4">
        <Share2 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">
          Partager cet article
        </h3>
      </div>
      
      <div className="flex flex-wrap gap-3">
        {/* Twitter */}
        <a
          href={shareLinks.twitter}
          target="_blank"
          rel="noopener noreferrer"
          className="group"
        >
          <Button
            variant="outline"
            size="lg"
            className="bg-white dark:bg-gray-900 hover:bg-sky-500 dark:hover:bg-sky-600 hover:text-white border-2 border-sky-400 dark:border-sky-600 transition-all duration-300 hover:scale-110 hover:shadow-xl"
          >
            <Twitter className="h-5 w-5 text-sky-500 group-hover:text-white transition-colors" />
            <span className="ml-2 font-medium">Twitter</span>
          </Button>
        </a>

        {/* Facebook */}
        <a
          href={shareLinks.facebook}
          target="_blank"
          rel="noopener noreferrer"
          className="group"
        >
          <Button
            variant="outline"
            size="lg"
            className="bg-white dark:bg-gray-900 hover:bg-blue-600 dark:hover:bg-blue-700 hover:text-white border-2 border-blue-500 dark:border-blue-600 transition-all duration-300 hover:scale-110 hover:shadow-xl"
          >
            <Facebook className="h-5 w-5 text-blue-600 group-hover:text-white transition-colors" />
            <span className="ml-2 font-medium">Facebook</span>
          </Button>
        </a>

        {/* Reddit */}
        <a
          href={shareLinks.reddit}
          target="_blank"
          rel="noopener noreferrer"
          className="group"
        >
          <Button
            variant="outline"
            size="lg"
            className="bg-white dark:bg-gray-900 hover:bg-orange-600 dark:hover:bg-orange-700 hover:text-white border-2 border-orange-500 dark:border-orange-600 transition-all duration-300 hover:scale-110 hover:shadow-xl"
          >
            <svg
              className="h-5 w-5 text-orange-600 group-hover:text-white transition-colors"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 0 0 .029-.463.33.33 0 0 0-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 0 0-.232-.095z"/>
            </svg>
            <span className="ml-2 font-medium">Reddit</span>
          </Button>
        </a>

        {/* SMS/iMessage */}
        <a
          href={shareLinks.sms}
          className="group"
        >
          <Button
            variant="outline"
            size="lg"
            className="bg-white dark:bg-gray-900 hover:bg-purple-600 dark:hover:bg-purple-700 hover:text-white border-2 border-purple-500 dark:border-purple-600 transition-all duration-300 hover:scale-110 hover:shadow-xl"
          >
            <MessageCircle className="h-5 w-5 text-purple-600 group-hover:text-white transition-colors" />
            <span className="ml-2 font-medium">Message</span>
          </Button>
        </a>

        {/* Copier le lien */}
        <Button
          variant="outline"
          size="lg"
          onClick={handleCopyLink}
          className="bg-white dark:bg-gray-900 hover:bg-gray-700 dark:hover:bg-gray-600 hover:text-white border-2 border-gray-400 dark:border-gray-600 transition-all duration-300 hover:scale-110 hover:shadow-xl"
        >
          {copied ? (
            <>
              <svg
                className="h-5 w-5 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
              <span className="ml-2 font-medium text-green-600">Copié !</span>
            </>
          ) : (
            <>
              <svg
                className="h-5 w-5 text-gray-600 group-hover:text-white transition-colors"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"
                />
              </svg>
              <span className="ml-2 font-medium">Copier</span>
            </>
          )}
        </Button>
      </div>

      <p className="text-xs text-gray-600 dark:text-gray-400 mt-4 text-center">
        Partagez cet article avec vos amis et votre communauté ! 🚀
      </p>
    </div>
  );
}

