'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Card } from '@/components/ui/card';
import { Calendar, ArrowRight, BookOpen } from 'lucide-react';

interface ArticleCardProps {
  article: {
    id: string;
    title: string;
    excerpt: string | null;
    slug: string;
    imageUrl: string | null;
    createdAt: string;
    user: {
      username: string;
    };
  };
}

export default function ArticleCard({ article }: ArticleCardProps) {
  return (
    <Link href={`/ressources/${article.slug}`} className="block group">
      <Card className="h-full md:min-h-[400px] overflow-hidden transition-all duration-500 hover:shadow-2xl hover:shadow-sky-500/30 hover:scale-[1.02] border-0 relative">
        {/* Image en background avec overlay */}
        <div className="absolute inset-0">
          {article.imageUrl ? (
            <Image 
              src={article.imageUrl} 
              alt={article.title}
              fill
              className="object-cover transition-all duration-700 group-hover:scale-110" 
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-sky-400 via-sky-500 to-sky-600">
              <BookOpen className="w-24 h-24 text-white/30" />
            </div>
          )}
          
          {/* Overlay noir avec éclaircissement au hover */}
          <div className="absolute inset-0 bg-black/60 group-hover:bg-black/40 transition-all duration-500" />
        </div>

        {/* Contenu par-dessus l'overlay */}
        <div className="relative h-full flex flex-col justify-between p-6">
          {/* Titre et date */}
          <div className="flex-1 flex flex-col justify-end space-y-4">
            <h3 className="text-2xl sm:text-3xl font-bold leading-tight text-white group-hover:text-sky-200 transition-colors duration-300 line-clamp-3">
              {article.title}
            </h3>
            
            <div className="flex items-center gap-2 text-white/80">
              <Calendar className="w-4 h-4" />
              <span className="text-sm font-medium">
                {new Date(article.createdAt).toLocaleDateString('fr-FR', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </span>
            </div>
          </div>

          {/* Flèche bleue en bas à droite */}
          
        </div>
        <div className="absolute bottom-2 right-2 flex justify-end mt-6">
            <div className="w-12 h-12 bg-gradient-to-br from-sky-500 to-sky-700 rounded-full flex items-center justify-center shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all duration-300">
              <ArrowRight className="w-6 h-6 text-white" />
            </div>
          </div>
        {/* Bordure bleue animée en bas */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-sky-400 via-sky-500 to-sky-600 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-700 origin-left" />
      </Card>
    </Link>
  );
}