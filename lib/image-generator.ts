import { createCanvas, loadImage, registerFont } from 'canvas';
import path from 'path';
import cloudinary from './cloudinary';

// Enregistrer la police Mogra
const fontPath = path.join(process.cwd(), 'public', 'fonts', 'Mogra', 'Mogra-Regular.ttf');
try {
  registerFont(fontPath, { family: 'Mogra' });
} catch (error) {
  console.error('Erreur lors du chargement de la police Mogra:', error);
}

// URL de l'image de fond par défaut
const DEFAULT_BACKGROUND_IMAGE = 'https://res.cloudinary.com/dtyf1x4hy/image/upload/v1761134563/psychozarticlefont_rqhqud.png';

/**
 * Génère une image d'article personnalisée avec le titre centré
 * @param title - Le titre de l'article
 * @param backgroundImageUrl - L'URL de l'image de fond (optionnel)
 * @returns L'URL de l'image générée uploadée sur Cloudinary
 */
export async function generateArticleImage(
  title: string,
  backgroundImageUrl?: string
): Promise<string> {
  try {
    // Dimensions de l'image
    const width = 1200;
    const height = 630;

    // Créer le canvas
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');

    // Charger l'image de fond
    const bgImageUrl = backgroundImageUrl || DEFAULT_BACKGROUND_IMAGE;
    const bgImage = await loadImage(bgImageUrl);

    // Dessiner l'image de fond
    ctx.drawImage(bgImage, 0, 0, width, height);

    // Configurer le texte
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Calculer la taille de police appropriée en fonction de la longueur du titre
    let fontSize = 72;
    if (title.length > 50) {
      fontSize = 48;
    } else if (title.length > 30) {
      fontSize = 60;
    }

    // Fonction pour dessiner le texte avec wrapping
    const drawTextWithWrapping = (text: string, maxWidth: number, lineHeight: number) => {
      const words = text.split(' ');
      const lines: string[] = [];
      let currentLine = words[0];

      ctx.font = `bold ${fontSize}px Mogra`;

      for (let i = 1; i < words.length; i++) {
        const testLine = currentLine + ' ' + words[i];
        const metrics = ctx.measureText(testLine);
        
        if (metrics.width > maxWidth) {
          lines.push(currentLine);
          currentLine = words[i];
        } else {
          currentLine = testLine;
        }
      }
      lines.push(currentLine);

      // Si trop de lignes, réduire encore la taille de police
      if (lines.length > 3) {
        fontSize = Math.max(36, fontSize - 12);
        return drawTextWithWrapping(text, maxWidth, lineHeight);
      }

      // Calculer la position Y pour centrer le texte
      const totalHeight = lines.length * lineHeight;
      const startY = (height - totalHeight) / 2 + lineHeight / 2;

      // Dessiner chaque ligne
      lines.forEach((line, index) => {
        const y = startY + (index * lineHeight);
        
        // Dessiner le contour blanc (plusieurs fois pour un effet plus épais)
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 12;
        ctx.font = `bold ${fontSize}px Mogra`;
        ctx.strokeText(line, width / 2, y);
        
        // Dessiner un second contour pour plus d'épaisseur
        ctx.lineWidth = 8;
        ctx.strokeText(line, width / 2, y);

        // Dessiner le texte en bleu clair
        ctx.fillStyle = '#87CEEB'; // Bleu ciel (sky blue)
        ctx.fillText(line, width / 2, y);
      });
    };

    // Dessiner le titre avec wrapping
    const maxWidth = width - 100; // Marges de 50px de chaque côté
    const lineHeight = fontSize * 1.3;
    drawTextWithWrapping(title, maxWidth, lineHeight);

    // Convertir le canvas en buffer
    const buffer = canvas.toBuffer('image/png');

    // Uploader sur Cloudinary
    const base64String = buffer.toString('base64');
    const dataURI = `data:image/png;base64,${base64String}`;

    const result = await cloudinary.uploader.upload(dataURI, {
      folder: 'blog-psychoz/article-images',
      resource_type: 'image',
      transformation: [
        { width: 1200, height: 630, crop: 'fill', quality: 'auto' },
        { fetch_format: 'auto' }
      ]
    });

    return result.secure_url;
  } catch (error) {
    console.error('Erreur lors de la génération de l\'image:', error);
    throw new Error('Erreur lors de la génération de l\'image d\'article');
  }
}

