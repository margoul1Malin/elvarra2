import { requireAdminAsync } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { generateArticleImage } from "@/lib/image-generator";

/**
 * Route API pour générer une image d'article personnalisée avec le titre
 * POST /api/admin/generate-article-image
 * Body: { title: string, backgroundImageUrl?: string }
 */
export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdminAsync(request);
    if (admin instanceof NextResponse) {
      return admin;
    }

    const body = await request.json();
    const { title, backgroundImageUrl } = body;

    if (!title) {
      return NextResponse.json(
        { error: 'Le titre est requis' },
        { status: 400 }
      );
    }

    console.log('🎨 Génération de l\'image pour:', title);

    // Générer l'image avec le titre
    const imageUrl = await generateArticleImage(title, backgroundImageUrl);

    console.log('✅ Image générée avec succès:', imageUrl);

    return NextResponse.json({ imageUrl });
  } catch (error) {
    console.error('❌ Erreur lors de la génération de l\'image:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la génération de l\'image' },
      { status: 500 }
    );
  }
}

