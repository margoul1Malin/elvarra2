import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const MAX_TAKE = 10;

// GET /api/article-comments?slug=mon-article&skip=3&take=3
// Renvoie une tranche de commentaires (les plus récents d'abord) et le total.
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get('slug');
    const skip = Math.max(0, parseInt(searchParams.get('skip') || '0', 10) || 0);
    const take = Math.min(MAX_TAKE, Math.max(1, parseInt(searchParams.get('take') || '3', 10) || 3));

    if (!slug) {
      return NextResponse.json({ error: 'Article requis' }, { status: 400 });
    }

    const article = await prisma.article.findUnique({
      where: { slug },
      select: { id: true, isPublished: true },
    });

    if (!article || !article.isPublished) {
      return NextResponse.json({ error: 'Article introuvable' }, { status: 404 });
    }

    const [comments, total] = await Promise.all([
      prisma.comment.findMany({
        where: { articleId: article.id },
        orderBy: { createdAt: 'desc' },
        skip,
        take,
        select: {
          id: true,
          content: true,
          authorName: true,
          createdAt: true,
          user: { select: { username: true } },
        },
      }),
      prisma.comment.count({ where: { articleId: article.id } }),
    ]);

    return NextResponse.json({
      total,
      comments: comments.map((c) => ({
        id: c.id,
        content: c.content,
        authorName: c.user?.username || c.authorName,
        createdAt: c.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error('Erreur lors du chargement des commentaires:', error);
    return NextResponse.json({ error: 'Erreur interne du serveur' }, { status: 500 });
  }
}