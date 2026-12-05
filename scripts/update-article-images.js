/**
 * Script pour mettre à jour toutes les images des articles avec l'image générée automatiquement
 * 
 * Usage: node scripts/update-article-images.js
 */

// Charger les variables d'environnement depuis .env
require('dotenv').config();

const { PrismaClient } = require('@prisma/client');
const { createCanvas, loadImage, registerFont } = require('canvas');
const path = require('path');
const cloudinary = require('cloudinary').v2;

const prisma = new PrismaClient();

// Configuration Cloudinary
cloudinary.config({
  cloudinary_url: process.env.CLOUDINARY_URL,
});

// Enregistrer la police Mogra
const fontPath = path.join(process.cwd(), 'public', 'fonts', 'Mogra', 'Mogra-Regular.ttf');
try {
  registerFont(fontPath, { family: 'Mogra' });
  console.log('✅ Police Mogra chargée avec succès');
} catch (error) {
  console.error('❌ Erreur lors du chargement de la police Mogra:', error);
  process.exit(1);
}

// URL de l'image de fond par défaut
const DEFAULT_BACKGROUND_IMAGE = 'https://res.cloudinary.com/dtyf1x4hy/image/upload/v1761134563/psychozarticlefont_rqhqud.png';

/**
 * Génère une image d'article personnalisée avec le titre centré
 * @param {string} title - Le titre de l'article
 * @param {string} backgroundImageUrl - L'URL de l'image de fond
 * @returns {Promise<string>} L'URL de l'image générée uploadée sur Cloudinary
 */
async function generateArticleImage(title, backgroundImageUrl = DEFAULT_BACKGROUND_IMAGE) {
  try {
    // Dimensions de l'image
    const width = 1200;
    const height = 630;

    // Créer le canvas
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');

    // Charger l'image de fond
    const bgImage = await loadImage(backgroundImageUrl);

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
    const drawTextWithWrapping = (text, maxWidth, lineHeight) => {
      const words = text.split(' ');
      const lines = [];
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
    console.error('❌ Erreur lors de la génération de l\'image:', error);
    throw error;
  }
}

/**
 * Fonction principale pour mettre à jour tous les articles
 */
async function updateAllArticleImages() {
  try {
    console.log('🚀 Démarrage de la mise à jour des images d\'articles...\n');

    // Récupérer tous les articles
    const articles = await prisma.article.findMany({
      select: {
        id: true,
        title: true,
        slug: true,
        imageUrl: true,
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    console.log(`📊 ${articles.length} article(s) trouvé(s)\n`);

    let successCount = 0;
    let errorCount = 0;

    // Mettre à jour chaque article
    for (let i = 0; i < articles.length; i++) {
      const article = articles[i];
      console.log(`\n[${i + 1}/${articles.length}] Traitement: "${article.title}"`);
      console.log(`   Slug: ${article.slug}`);
      console.log(`   Image actuelle: ${article.imageUrl || 'Aucune'}`);

      try {
        // Générer la nouvelle image
        console.log('   🎨 Génération de la nouvelle image...');
        const newImageUrl = await generateArticleImage(article.title);
        
        // Mettre à jour l'article dans la database
        await prisma.article.update({
          where: { id: article.id },
          data: { imageUrl: newImageUrl }
        });

        console.log(`   ✅ Succès! Nouvelle image: ${newImageUrl}`);
        successCount++;

        // Petite pause pour éviter de surcharger Cloudinary
        await new Promise(resolve => setTimeout(resolve, 1000));

      } catch (error) {
        console.error(`   ❌ Erreur:`, error.message);
        errorCount++;
      }
    }

    // Résumé
    console.log('\n' + '='.repeat(80));
    console.log('📊 RÉSUMÉ');
    console.log('='.repeat(80));
    console.log(`✅ Articles mis à jour avec succès: ${successCount}`);
    console.log(`❌ Erreurs: ${errorCount}`);
    console.log(`📝 Total: ${articles.length}`);
    console.log('='.repeat(80) + '\n');

  } catch (error) {
    console.error('\n❌ Erreur fatale:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Vérifier que CLOUDINARY_URL est définie
if (!process.env.CLOUDINARY_URL) {
  console.error('❌ ERREUR: La variable d\'environnement CLOUDINARY_URL n\'est pas définie');
  console.error('   Veuillez définir CLOUDINARY_URL dans votre fichier .env');
  process.exit(1);
}

// Exécuter le script
updateAllArticleImages()
  .then(() => {
    console.log('✨ Script terminé avec succès!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Le script a échoué:', error);
    process.exit(1);
  });

